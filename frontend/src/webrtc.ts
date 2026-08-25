import type { SignalMessage } from './types'
import type { SignalingClient } from './signaling'
import { getProcessedMicrophoneStream } from './audioConstraints'
import { getDesktop, isDesktopApp } from './desktop'
import { LiveKitSfu, type LiveKitJoin } from './livekitSfu'
import {
  getScreenQuality,
  screenShareSendParams,
  type ScreenQualityId,
  type ScreenQualityPreset,
} from './screenQuality'
import {
  createCaptureController,
  describeCaptureAudioTrack,
  describeCaptureTrack,
  gameDisplayMediaConstraints,
  gameDisplayMediaConstraintsFallback,
  logCapture,
  logCaptureError,
  logWebrtc,
  startCaptureWatchdog,
} from './screenCapture'

type PeerMap = Map<string, RTCPeerConnection>

export type CaptureInterruptedInfo = {
  reason: 'track_ended' | 'freeze' | 'device_lost'
  message: string
}

/**
 * Full-mesh WebRTC: each local peer connects to every remote participant.
 * Audio uses getUserMedia; screen uses getDisplayMedia and replaces/adds a video track.
 *
 * Capture is browser getDisplayMedia (window-preferring). True Windows Graphics Capture
 * (WGC/D3D11) is not available inside a normal web page without Electron/native helper.
 */
export class WebRtcManager {
  private peers: PeerMap = new Map()
  private localStream: MediaStream | null = null
  private screenStream: MediaStream | null = null
  private iceServers: RTCIceServer[] = []
  private localUserId: string | null = null
  private signaling: SignalingClient
  private micEnabled = true
  private onRemoteStream: (userId: string, stream: MediaStream) => void
  private onRemoteStreamRemoved: (userId: string) => void
  private onSpeakingChange: (userId: string, speaking: boolean) => void
  private onScreenShareEnded: () => void
  private onCaptureInterrupted: (info: CaptureInterruptedInfo) => void
  private onCaptureResumed: () => void
  private onError: (message: string) => void
  private audioContexts = new Map<string, { ctx: AudioContext; analyser: AnalyserNode; raf: number }>()
  private makingOffer = new Set<string>()
  private ignoreOffer = new Set<string>()
  /** Outbound screen-share senders kept across stop/start so replaceTrack works without refresh. */
  private screenVideoSenders = new Map<string, RTCRtpSender>()
  private screenAudioSenders = new Map<string, RTCRtpSender[]>()
  /** Inbound screen streams per peer, so a restarted share can be shown again. */
  private remoteScreenStreams = new Map<string, MediaStream>()
  /** Peers that joined mid-share and still need an offer carrying our screen. */
  private pendingScreenRenegotiation = new Set<string>()
  private stopWatchdog: (() => void) | null = null
  private captureInterrupted = false
  private activeQualityId: ScreenQualityId = '1080p'
  private recovering = false
  private audioInputId: string | null = null
  private autoRecoverAttempts = 0
  private autoRecoverTimer: number | null = null
  private sfu: LiveKitSfu | null = null

  constructor(options: {
    signaling: SignalingClient
    onRemoteStream: (userId: string, stream: MediaStream) => void
    onRemoteStreamRemoved: (userId: string) => void
    onSpeakingChange: (userId: string, speaking: boolean) => void
    onScreenShareEnded: () => void
    onCaptureInterrupted?: (info: CaptureInterruptedInfo) => void
    onCaptureResumed?: () => void
    onError: (message: string) => void
  }) {
    this.signaling = options.signaling
    this.onRemoteStream = options.onRemoteStream
    this.onRemoteStreamRemoved = options.onRemoteStreamRemoved
    this.onSpeakingChange = options.onSpeakingChange
    this.onScreenShareEnded = options.onScreenShareEnded
    this.onCaptureInterrupted = options.onCaptureInterrupted ?? (() => {})
    this.onCaptureResumed = options.onCaptureResumed ?? (() => {})
    this.onError = options.onError
  }

  async init(
    iceServers: RTCIceServer[],
    localUserId: string,
    livekit?: LiveKitJoin | null,
  ): Promise<void> {
    this.iceServers = iceServers
    this.localUserId = localUserId

    for (const id of [...this.peers.keys()]) {
      this.removePeer(id)
    }

    if (livekit?.url && livekit.token) {
      const sfu = new LiveKitSfu({
        onRemoteStream: this.onRemoteStream,
        onRemoteStreamRemoved: this.onRemoteStreamRemoved,
        onSpeakingChange: this.onSpeakingChange,
        onError: this.onError,
      })
      try {
        await sfu.connect(livekit)
        this.sfu = sfu
        logWebrtc('mídia via SFU (LiveKit) — um encode de tela para todos')
      } catch (e) {
        logWebrtc('LiveKit indisponível — usando malha P2P', e)
        await sfu.disconnect()
        this.sfu = null
      }
    }

    if (!this.localStream) {
      try {
        this.localStream = await getProcessedMicrophoneStream(this.audioInputId)
        this.watchSpeaking('local', this.localStream)
        if (this.sfu) {
          const mic = this.localStream.getAudioTracks()[0]
          if (mic) await this.sfu.publishMicrophone(mic)
        }
      } catch (e) {
        this.micEnabled = false
        logWebrtc('microfone indisponível — entrando em modo somente ouvir', e)
      }
    }
  }

  usesSfu(): boolean {
    return this.sfu !== null
  }

  getLocalStream(): MediaStream | null {
    return this.localStream
  }

  hasMicrophone(): boolean {
    return this.localStream !== null
  }

  getAudioInputId(): string | null {
    return this.audioInputId ?? this.localStream?.getAudioTracks()[0]?.getSettings().deviceId ?? null
  }

  /** Switch microphone without renegotiating: replaceTrack on the existing senders. */
  async setAudioInput(deviceId: string | null): Promise<boolean> {
    this.audioInputId = deviceId

    if (!this.localStream) {
      // Listener mode: acquiring the device also attaches it to every peer.
      return this.enableMicrophone()
    }

    let stream: MediaStream
    try {
      stream = await getProcessedMicrophoneStream(deviceId)
    } catch (e) {
      logWebrtc('falha ao trocar entrada de áudio', e)
      return false
    }

    const micTrack = stream.getAudioTracks()[0]
    if (!micTrack) {
      stream.getTracks().forEach((t) => t.stop())
      return false
    }
    micTrack.enabled = this.micEnabled

    const previous = this.localStream
    const previousTrackIds = new Set(previous.getAudioTracks().map((t) => t.id))

    if (this.sfu) {
      this.stopSpeakingWatch('local')
      if (this.localUserId) this.stopSpeakingWatch(this.localUserId)
      previous.getTracks().forEach((t) => t.stop())
      this.localStream = stream
      this.watchSpeaking('local', stream)
      await this.sfu.replaceMicrophone(micTrack)
      return true
    }

    for (const [remoteUserId, pc] of this.peers) {
      const screenAudio = new Set(this.screenAudioSenders.get(remoteUserId) ?? [])
      for (const sender of pc.getSenders()) {
        if (screenAudio.has(sender)) continue
        if (!sender.track || sender.track.kind !== 'audio') continue
        if (!previousTrackIds.has(sender.track.id)) continue
        await sender.replaceTrack(micTrack)
        logWebrtc('entrada de áudio substituída', { peer: remoteUserId })
      }
    }

    this.stopSpeakingWatch('local')
    if (this.localUserId) this.stopSpeakingWatch(this.localUserId)
    previous.getTracks().forEach((t) => t.stop())

    this.localStream = stream
    this.watchSpeaking('local', stream)
    return true
  }

  isMicEnabled(): boolean {
    return this.micEnabled
  }

  /**
   * Acquire the mic after joining (headset plugged in later) and start sending it,
   * reusing the recvonly audio transceiver created when we joined without a mic.
   */
  async enableMicrophone(): Promise<boolean> {
    if (this.localStream) return true

    let stream: MediaStream
    try {
      stream = await getProcessedMicrophoneStream(this.audioInputId)
    } catch (e) {
      logWebrtc('falha ao ativar microfone', e)
      return false
    }

    const micTrack = stream.getAudioTracks()[0]
    if (!micTrack) {
      stream.getTracks().forEach((t) => t.stop())
      return false
    }

    this.localStream = stream
    this.watchSpeaking('local', stream)
    this.micEnabled = true
    this.signaling.send({ type: 'MIC_STATE', micEnabled: true })

    if (this.sfu) {
      await this.sfu.publishMicrophone(micTrack)
      return true
    }

    for (const [remoteUserId, pc] of this.peers) {
      const screenAudio = new Set(this.screenAudioSenders.get(remoteUserId) ?? [])
      let attached = false

      for (const transceiver of pc.getTransceivers()) {
        if (screenAudio.has(transceiver.sender)) continue
        if (transceiver.sender.track) continue
        if (transceiver.receiver.track?.kind !== 'audio') continue
        await transceiver.sender.replaceTrack(micTrack)
        transceiver.direction = 'sendrecv'
        attached = true
        break
      }

      if (!attached) {
        pc.addTrack(micTrack, stream)
      }
      logWebrtc('microfone anexado', { peer: remoteUserId, reusedTransceiver: attached })
      await this.createAndSendOffer(remoteUserId, pc)
    }

    return true
  }

  async setMicEnabled(enabled: boolean): Promise<boolean> {
    if (enabled && !this.localStream) {
      const acquired = await this.enableMicrophone()
      if (!acquired) {
        this.micEnabled = false
        this.signaling.send({ type: 'MIC_STATE', micEnabled: false })
        return false
      }
    }

    this.micEnabled = enabled
    this.localStream?.getAudioTracks().forEach((track) => {
      track.enabled = enabled
    })
    this.sfu?.setMicrophoneEnabled(enabled)
    this.signaling.send({ type: 'MIC_STATE', micEnabled: enabled })
    return enabled
  }

  async setNoiseSuppression(enabled: boolean): Promise<void> {
    const track = this.localStream?.getAudioTracks()[0]
    if (!track) return
    try {
      await track.applyConstraints({
        echoCancellation: true,
        noiseSuppression: enabled,
        autoGainControl: true,
        // @ts-expect-error voiceIsolation optional
        voiceIsolation: enabled,
      })
    } catch {
      try {
        await track.applyConstraints({
          echoCancellation: true,
          noiseSuppression: enabled,
          autoGainControl: true,
        })
      } catch {
        // Best-effort
      }
    }
  }

  /** Polite peer = lexicographically greater userId (avoids glare). */
  private isPolite(remoteUserId: string): boolean {
    if (!this.localUserId) return false
    return this.localUserId > remoteUserId
  }

  async connectToPeer(remoteUserId: string, initiator: boolean): Promise<void> {
    if (this.sfu) return
    if (this.peers.has(remoteUserId) || remoteUserId === this.localUserId) {
      return
    }

    const pc = this.createPeerConnection(remoteUserId)
    this.peers.set(remoteUserId, pc)

    if (this.localStream) {
      for (const track of this.localStream.getTracks()) {
        pc.addTrack(track, this.localStream)
      }
    } else {
      // Listen-only: still needs an audio m-line so remote voice reaches us.
      pc.addTransceiver('audio', { direction: 'recvonly' })
    }
    if (this.screenStream) {
      // Someone joined while we share. If they are the one offering, their offer
      // has no m-line for our screen and an answer cannot add one, so the share
      // only reaches them through a follow-up offer of ours.
      if (!initiator) {
        this.pendingScreenRenegotiation.add(remoteUserId)
      }
      const videoTrack = this.screenStream.getVideoTracks()[0]
      if (videoTrack) {
        const sender = pc.addTrack(videoTrack, this.screenStream)
        this.screenVideoSenders.set(remoteUserId, sender)
      }
      const audioSenders: RTCRtpSender[] = []
      for (const audioTrack of this.screenStream.getAudioTracks()) {
        audioSenders.push(pc.addTrack(audioTrack, this.screenStream))
      }
      if (audioSenders.length > 0) {
        this.screenAudioSenders.set(remoteUserId, audioSenders)
      }
    }

    this.preferHardwareVideoCodecs(pc)
    if (this.screenStream) {
      void this.refreshAllScreenEncoding()
    }

    if (initiator) {
      await this.createAndSendOffer(remoteUserId, pc)
    }
  }

  /**
   * H.264 is the one Chromium can hand to the GPU (NVENC/QuickSync). VP8 is
   * software, and a mesh of 1080p shares will stall the game if each peer
   * encodes in software.
   */
  private preferHardwareVideoCodecs(pc: RTCPeerConnection): void {
    try {
      const caps = RTCRtpSender.getCapabilities?.('video')
      if (!caps?.codecs.length) return
      const h264 = caps.codecs.filter((c) => c.mimeType.toLowerCase() === 'video/h264')
      if (h264.length === 0) return
      const others = caps.codecs.filter((c) => c.mimeType.toLowerCase() !== 'video/h264')
      const ordered = [...h264, ...others]
      for (const transceiver of pc.getTransceivers()) {
        const kind = transceiver.sender.track?.kind ?? transceiver.receiver.track?.kind
        if (kind !== 'video') continue
        transceiver.setCodecPreferences(ordered)
      }
    } catch {
      // Codec order is best-effort; VP8 still works, just heavier.
    }
  }

  private createPeerConnection(remoteUserId: string): RTCPeerConnection {
    const pc = new RTCPeerConnection({ iceServers: this.iceServers })

    pc.onicecandidate = (event) => {
      if (event.candidate) {
        this.signaling.send({
          type: 'ICE_CANDIDATE',
          targetUserId: remoteUserId,
          candidate: event.candidate.toJSON(),
        })
      }
    }

    pc.ontrack = (event) => {
      const track = event.track
      // Prefer a stream that actually contains this track (screen share often arrives alone).
      let stream = event.streams[0]
      if (!stream || !stream.getTracks().some((t) => t.id === track.id)) {
        stream = new MediaStream([track])
      }

      const deliver = () => this.onRemoteStream(remoteUserId, stream!)

      if (track.kind === 'video') {
        this.remoteScreenStreams.set(remoteUserId, stream)
      }

      // Chrome can fire ontrack while the track is still muted → black frame until unmute.
      if (track.kind === 'video' && track.muted) {
        track.onunmute = () => {
          track.onunmute = null
          deliver()
        }
      }
      deliver()

      if (track.kind === 'audio') {
        this.watchSpeaking(remoteUserId, stream)
      }
    }

    pc.onconnectionstatechange = () => {
      if (pc.connectionState === 'failed' || pc.connectionState === 'closed') {
        this.removePeer(remoteUserId)
      }
    }

    return pc
  }

  private async createAndSendOffer(remoteUserId: string, pc: RTCPeerConnection): Promise<void> {
    try {
      this.preferHardwareVideoCodecs(pc)
      this.makingOffer.add(remoteUserId)
      const offer = await pc.createOffer()
      await pc.setLocalDescription(offer)
      this.signaling.send({
        type: 'OFFER',
        targetUserId: remoteUserId,
        sdp: offer.sdp,
      })
    } catch (e) {
      this.onError('Falha ao criar oferta WebRTC.')
      console.error(e)
    } finally {
      this.makingOffer.delete(remoteUserId)
    }
  }

  async handleSignal(message: SignalMessage): Promise<void> {
    if (this.sfu) return
    const remoteUserId = message.userId
    if (!remoteUserId) return

    switch (message.type) {
      case 'OFFER':
        await this.handleOffer(remoteUserId, message.sdp)
        break
      case 'ANSWER':
        await this.handleAnswer(remoteUserId, message.sdp)
        break
      case 'ICE_CANDIDATE':
        await this.handleIce(remoteUserId, message.candidate)
        break
      default:
        break
    }
  }

  private async handleOffer(remoteUserId: string, sdp?: string): Promise<void> {
    if (!sdp) return

    let pc = this.peers.get(remoteUserId)
    if (!pc) {
      await this.connectToPeer(remoteUserId, false)
      pc = this.peers.get(remoteUserId)
    }
    if (!pc) return

    const offerCollision =
      this.makingOffer.has(remoteUserId) || pc.signalingState !== 'stable'

    const polite = this.isPolite(remoteUserId)
    if (offerCollision) {
      if (!polite) {
        this.ignoreOffer.add(remoteUserId)
        return
      }
      await pc.setLocalDescription({ type: 'rollback' })
    }
    this.ignoreOffer.delete(remoteUserId)

    this.preferHardwareVideoCodecs(pc)
    await pc.setRemoteDescription({ type: 'offer', sdp })
    const answer = await pc.createAnswer()
    await pc.setLocalDescription(answer)
    this.signaling.send({
      type: 'ANSWER',
      targetUserId: remoteUserId,
      sdp: answer.sdp,
    })

    if (this.pendingScreenRenegotiation.delete(remoteUserId)) {
      logWebrtc('renegociando para entregar a tela a quem acabou de entrar', {
        peer: remoteUserId,
      })
      await this.createAndSendOffer(remoteUserId, pc)
    }
  }

  private async handleAnswer(remoteUserId: string, sdp?: string): Promise<void> {
    const pc = this.peers.get(remoteUserId)
    if (!pc || !sdp) return
    if (this.ignoreOffer.has(remoteUserId)) return
    await pc.setRemoteDescription({ type: 'answer', sdp })
  }

  private async handleIce(remoteUserId: string, candidate?: RTCIceCandidateInit): Promise<void> {
    const pc = this.peers.get(remoteUserId)
    if (!pc || !candidate) return
    try {
      await pc.addIceCandidate(candidate)
    } catch (e) {
      if (!this.ignoreOffer.has(remoteUserId)) {
        console.warn('ICE candidate error', e)
      }
    }
  }

  getScreenStream(): MediaStream | null {
    return this.screenStream
  }

  isCaptureInterrupted(): boolean {
    return this.captureInterrupted
  }

  async startScreenShare(qualityId: ScreenQualityId = '1080p'): Promise<MediaStream> {
    this.autoRecoverAttempts = 0
    this.activeQualityId = qualityId
    const preset = getScreenQuality(qualityId)
    const stream = await this.acquireDisplayMedia(preset)
    return this.bindScreenStream(stream, preset, { isRecovery: false })
  }

  /**
   * Re-open the app/window picker and replace tracks without ending the room share session.
   * Used when exclusive fullscreen (or similar) kills the previous capture source.
   */
  async recoverScreenShare(qualityId?: ScreenQualityId): Promise<MediaStream> {
    if (this.recovering) {
      throw new Error('Recuperação de captura já em andamento.')
    }
    this.recovering = true
    try {
      const q = qualityId ?? this.activeQualityId
      this.activeQualityId = q
      const preset = getScreenQuality(q)
      logCapture('recriando captura (recuperação)', { quality: q })
      const stream = await this.acquireDisplayMedia(preset)
      return await this.bindScreenStream(stream, preset, { isRecovery: true })
    } finally {
      this.recovering = false
    }
  }

  private async acquireDisplayMedia(preset: ScreenQualityPreset): Promise<MediaStream> {
    const controller = createCaptureController()
    logCapture('captura iniciada — abrindo seletor de aplicativo/janela', {
      mode: 'getDisplayMedia+window-prefer',
      quality: `${preset.width}x${preset.height}@${preset.frameRate}`,
      hasCaptureController: Boolean(controller),
    })

    try {
      const stream = await navigator.mediaDevices.getDisplayMedia(
        gameDisplayMediaConstraints(preset, controller),
      )
      return stream
    } catch (e) {
      if (e instanceof DOMException && e.name === 'NotAllowedError') {
        logCaptureError('usuário cancelou ou navegador bloqueou o seletor', e)
        throw e
      }
      logCaptureError('constraints avançadas rejeitadas — tentando fallback janela/vídeo', e)
      try {
        return await navigator.mediaDevices.getDisplayMedia(
          gameDisplayMediaConstraintsFallback(preset, controller),
        )
      } catch (e2) {
        if (e2 instanceof DOMException && e2.name === 'NotAllowedError') {
          throw e2
        }
        logCaptureError('falha ao obter DisplayMedia', e2)
        throw e2
      }
    }
  }

  private async bindScreenStream(
    stream: MediaStream,
    preset: ScreenQualityPreset,
    opts: { isRecovery: boolean },
  ): Promise<MediaStream> {
    const previous = this.screenStream
    this.stopCaptureWatchdog()

    const videoTrack = stream.getVideoTracks()[0]
    if (!videoTrack) {
      stream.getTracks().forEach((t) => t.stop())
      throw new Error('Nenhuma faixa de vídeo no compartilhamento.')
    }

    videoTrack.contentHint = 'motion'
    const desc = describeCaptureTrack(videoTrack)
    logCapture('aplicação selecionada', desc)
    if (desc.displaySurface === 'monitor') {
      logCapture(
        'aviso: superfície é monitor inteiro — para jogos, prefira a janela/aplicativo no seletor',
      )
    }

    const sharedAudioTrack = stream.getAudioTracks()[0]
    if (sharedAudioTrack) {
      logCapture('áudio do compartilhamento', describeCaptureAudioTrack(sharedAudioTrack))
    }

    try {
      // Only frameRate — width/height applyConstraints crops and looks like zoom.
      await videoTrack.applyConstraints({
        frameRate: { ideal: preset.frameRate },
      })
    } catch {
      // Constraints are best-effort
    }

    videoTrack.onended = () => {
      logCaptureError('faixa de vídeo encerrada (comum em fullscreen exclusivo DirectX)')
      this.handleCaptureInterrupted('track_ended', 'A captura do jogo/janela foi encerrada.')
    }
    videoTrack.onmute = () => {
      logCapture('track muted (possível perda temporária de frames)')
    }
    videoTrack.onunmute = () => {
      logCapture('track unmuted — frames podem ter retomado')
    }

    this.screenStream = stream
    this.captureInterrupted = false

    if (this.sfu) {
      await this.sfu.publishScreen(stream, preset)
    } else {
      await this.pushScreenTracksToPeers(stream, videoTrack, preset)
    }

    if (previous && previous !== stream) {
      for (const track of previous.getTracks()) {
        track.onended = null
        track.onmute = null
        track.onunmute = null
        try {
          track.stop()
        } catch {
          // ignore
        }
      }
    }

    this.startCaptureWatchdogFor(stream)
    logWebrtc(opts.isRecovery ? 'track substituída (recuperação)' : 'track criada', {
      videoTrackId: videoTrack.id,
      audioTracks: stream.getAudioTracks().length,
      peers: this.peers.size,
    })

    return stream
  }

  private async pushScreenTracksToPeers(
    stream: MediaStream,
    videoTrack: MediaStreamTrack,
    preset: ScreenQualityPreset,
  ): Promise<void> {
    const peersNeedingOffer: string[] = []

    for (const [remoteUserId, pc] of this.peers) {
      let needsOffer = false

      let videoSender = this.screenVideoSenders.get(remoteUserId)
      if (videoSender && !pc.getSenders().includes(videoSender)) {
        this.screenVideoSenders.delete(remoteUserId)
        videoSender = undefined
      }

      if (videoSender) {
        await videoSender.replaceTrack(videoTrack)
        await this.applyVideoEncoding(videoSender, videoTrack, preset)
        logWebrtc('replaceTrack vídeo', { peer: remoteUserId })
      } else {
        videoSender = pc.addTrack(videoTrack, stream)
        this.screenVideoSenders.set(remoteUserId, videoSender)
        await this.applyVideoEncoding(videoSender, videoTrack, preset)
        needsOffer = true
        logWebrtc('addTrack vídeo', { peer: remoteUserId })
      }

      const audioSenders = (this.screenAudioSenders.get(remoteUserId) ?? []).filter((s) =>
        pc.getSenders().includes(s),
      )
      const nextAudioSenders: RTCRtpSender[] = []
      const screenAudioTracks = stream.getAudioTracks()

      for (let i = 0; i < Math.max(screenAudioTracks.length, audioSenders.length); i++) {
        const track = screenAudioTracks[i]
        const existing = audioSenders[i]
        if (track && existing) {
          await existing.replaceTrack(track)
          nextAudioSenders.push(existing)
        } else if (track && !existing) {
          nextAudioSenders.push(pc.addTrack(track, stream))
          needsOffer = true
        } else if (!track && existing) {
          await existing.replaceTrack(null)
          nextAudioSenders.push(existing)
        }
      }
      this.screenAudioSenders.set(remoteUserId, nextAudioSenders)

      if (needsOffer) {
        peersNeedingOffer.push(remoteUserId)
      }
    }

    await this.refreshAllScreenEncoding()

    for (const remoteUserId of peersNeedingOffer) {
      const pc = this.peers.get(remoteUserId)
      if (pc) {
        logWebrtc('renegociação (nova m-line de tela)', { peer: remoteUserId })
        await this.createAndSendOffer(remoteUserId, pc)
      }
    }
  }

  private startCaptureWatchdogFor(stream: MediaStream): void {
    this.stopCaptureWatchdog()
    this.stopWatchdog = startCaptureWatchdog(
      stream,
      {
        onFrame: ({ width, height, framesInWindow }) => {
          if (this.captureInterrupted) {
            this.captureInterrupted = false
            logCapture('frames retomados após interrupção')
            this.onCaptureResumed()
          }
          logCapture('frames recebidos', {
            resolution: `${width}x${height}`,
            framesInWindow,
            approxFps: Math.round(framesInWindow / 5),
          })
        },
        onFreeze: (idleMs) => {
          logCaptureError('perda de frame / captura congelada', { idleMs: Math.round(idleMs) })
          this.handleCaptureInterrupted(
            'freeze',
            'A captura parou de enviar frames (fullscreen/resolução/monitor?).',
          )
        },
        onError: (message, detail) => {
          logCaptureError(message, detail)
        },
      },
      { freezeMs: 3_500, logEveryMs: 5_000 },
    )
  }

  private stopCaptureWatchdog(): void {
    if (this.stopWatchdog) {
      this.stopWatchdog()
      this.stopWatchdog = null
    }
  }

  private handleCaptureInterrupted(
    reason: CaptureInterruptedInfo['reason'],
    message: string,
  ): void {
    if (this.recovering) return
    if (this.captureInterrupted && reason === 'freeze') return

    this.captureInterrupted = true
    logCaptureError('fonte de captura inválida — aguardando recriação', { reason })

    if (reason === 'track_ended' || reason === 'device_lost') {
      // Source is gone; keep WebRTC share slot but stop watching the dead track.
      this.stopCaptureWatchdog()
    }
    // freeze: keep watchdog so spontaneous resume (borderless/restore) clears the banner.

    // Desktop knows which source was picked, so it can rebuild silently.
    if (isDesktopApp() && this.screenStream) {
      void this.attemptAutoRecovery()
      return
    }

    this.onCaptureInterrupted({ reason, message })
  }

  /**
   * Desktop-only: rebuild the capture without user interaction. After repeated
   * failures we ask the shell for a screen instead — the usual sign that the game
   * went into exclusive fullscreen, where window capture cannot work.
   */
  private async attemptAutoRecovery(): Promise<void> {
    if (this.recovering) return
    this.autoRecoverAttempts += 1
    const attempt = this.autoRecoverAttempts

    try {
      if (attempt >= 2) {
        logCapture('captura de janela falhou repetidamente — usando a tela do jogo')
        await getDesktop()?.fallbackToScreen()
      }
      await this.recoverScreenShare()
      this.autoRecoverAttempts = 0
      logCapture('captura recriada automaticamente', { attempt })
      this.onCaptureResumed()
    } catch (e) {
      logCaptureError('falha ao recriar captura automaticamente', e)
      if (attempt >= 3) {
        this.autoRecoverAttempts = 0
        this.onCaptureInterrupted({
          reason: 'freeze',
          message: 'Não foi possível retomar a captura do jogo automaticamente.',
        })
        return
      }
      this.autoRecoverTimer = window.setTimeout(() => {
        this.autoRecoverTimer = null
        void this.attemptAutoRecovery()
      }, 1_500)
    }
  }

  /**
   * Re-balance every outbound screen encoder when someone joins or leaves.
   * Each peer connection encodes the share on its own, so 4 viewers without
   * this step is four full-rate 1080p encodes on the machine that is also
   * playing the game.
   */
  private async refreshAllScreenEncoding(): Promise<void> {
    const videoTrack = this.screenStream?.getVideoTracks()[0]
    if (!videoTrack) return
    const preset = getScreenQuality(this.activeQualityId)
    const viewers = this.screenVideoSenders.size
    const send = screenShareSendParams(videoTrack.getSettings(), preset, viewers)
    logWebrtc('ajustando encoding da malha', { viewers, ...send })
    try {
      await videoTrack.applyConstraints({
        frameRate: { ideal: send.maxFramerate, max: send.maxFramerate },
      })
    } catch {
      // Frame-rate cap is best-effort.
    }
    for (const [remoteUserId, sender] of this.screenVideoSenders) {
      const pc = this.peers.get(remoteUserId)
      if (!pc || !pc.getSenders().includes(sender)) continue
      await this.applyVideoEncoding(sender, videoTrack, preset)
    }
  }

  private async applyVideoEncoding(
    sender: RTCRtpSender,
    track: MediaStreamTrack,
    preset: ScreenQualityPreset,
  ): Promise<void> {
    try {
      const params = sender.getParameters()
      if (!params.encodings || params.encodings.length === 0) {
        params.encodings = [{}]
      }
      const send = screenShareSendParams(
        track.getSettings(),
        preset,
        this.screenVideoSenders.size,
      )
      params.degradationPreference = 'maintain-framerate'
      params.encodings[0].maxBitrate = send.maxBitrate
      params.encodings[0].maxFramerate = send.maxFramerate
      params.encodings[0].scaleResolutionDownBy = send.scaleResolutionDownBy
      params.encodings[0].priority = 'high'
      await sender.setParameters(params)
      logWebrtc('encoding aplicada', {
        ...send,
        viewers: this.screenVideoSenders.size,
        capture: track.getSettings(),
      })
    } catch {
      // Encoding limits are best-effort across browsers
    }
  }

  /** Notify peers/server that local screen share tracks were removed. */
  async stopScreenShare(notifyServer = true): Promise<void> {
    this.stopCaptureWatchdog()
    this.captureInterrupted = false
    this.recovering = false
    this.autoRecoverAttempts = 0
    if (this.autoRecoverTimer !== null) {
      window.clearTimeout(this.autoRecoverTimer)
      this.autoRecoverTimer = null
    }
    void getDesktop()?.clearSource()
    this.pendingScreenRenegotiation.clear()
    await this.sfu?.unpublishScreen()
    const screenTracks = this.screenStream?.getTracks() ?? []

    // Detach from peer connections first, then stop media tracks.
    for (const [remoteUserId, pc] of this.peers) {
      const videoSender = this.screenVideoSenders.get(remoteUserId)
      if (videoSender && pc.getSenders().includes(videoSender)) {
        try {
          await videoSender.replaceTrack(null)
          logWebrtc('track vídeo limpa', { peer: remoteUserId })
        } catch (e) {
          logCaptureError('falha ao limpar sender de vídeo', e)
        }
      }

      const audioSenders = this.screenAudioSenders.get(remoteUserId) ?? []
      for (const sender of audioSenders) {
        if (!pc.getSenders().includes(sender)) continue
        try {
          await sender.replaceTrack(null)
        } catch (e) {
          logCaptureError('falha ao limpar sender de áudio de tela', e)
        }
      }
    }

    for (const track of screenTracks) {
      track.onended = null
      track.onmute = null
      track.onunmute = null
      track.stop()
    }
    this.screenStream = null
    logWebrtc('track encerrada (compartilhamento parado)')

    if (notifyServer) {
      this.signaling.send({ type: 'SCREEN_SHARE_STOP' })
      this.onScreenShareEnded()
    }
  }

  /**
   * Show a peer's screen again after they restart a share. The sender reuses its
   * track slot via replaceTrack, so no new `ontrack` fires and the receiver would
   * otherwise sit on an empty stage. There is no mute/unmute transition to rely
   * on either: a stopped sender keeps the inbound track unmuted.
   */
  redeliverRemoteScreen(remoteUserId: string): boolean {
    const stream = this.remoteScreenStreams.get(remoteUserId)
    if (!stream) return false
    if (!stream.getVideoTracks().some((t) => t.readyState === 'live')) return false
    logWebrtc('reexibindo tela do peer (compartilhamento reiniciado)', { peer: remoteUserId })
    this.onRemoteStream(remoteUserId, stream)
    return true
  }

  removePeer(remoteUserId: string): void {
    const pc = this.peers.get(remoteUserId)
    if (pc) {
      pc.close()
      this.peers.delete(remoteUserId)
    }
    this.screenVideoSenders.delete(remoteUserId)
    this.screenAudioSenders.delete(remoteUserId)
    this.remoteScreenStreams.delete(remoteUserId)
    this.pendingScreenRenegotiation.delete(remoteUserId)
    this.stopSpeakingWatch(remoteUserId)
    this.onRemoteStreamRemoved(remoteUserId)
    if (this.screenStream) {
      void this.refreshAllScreenEncoding()
    }
  }

  private watchSpeaking(userId: string, stream: MediaStream): void {
    this.stopSpeakingWatch(userId)
    const audioTracks = stream.getAudioTracks()
    if (audioTracks.length === 0) return

    try {
      const ctx = new AudioContext()
      const source = ctx.createMediaStreamSource(stream)
      const analyser = ctx.createAnalyser()
      analyser.fftSize = 512
      source.connect(analyser)
      const data = new Uint8Array(analyser.frequencyBinCount)
      let speaking = false

      const tick = () => {
        analyser.getByteFrequencyData(data)
        const avg = data.reduce((a, b) => a + b, 0) / data.length
        const next = avg > 18
        if (next !== speaking) {
          speaking = next
          this.onSpeakingChange(userId === 'local' ? (this.localUserId ?? 'local') : userId, speaking)
        }
        const raf = requestAnimationFrame(tick)
        const entry = this.audioContexts.get(userId)
        if (entry) entry.raf = raf
      }

      const raf = requestAnimationFrame(tick)
      this.audioContexts.set(userId, { ctx, analyser, raf })
    } catch {
      // Speaking indicator is best-effort
    }
  }

  private stopSpeakingWatch(userId: string): void {
    const entry = this.audioContexts.get(userId)
    if (!entry) return
    cancelAnimationFrame(entry.raf)
    void entry.ctx.close()
    this.audioContexts.delete(userId)
  }

  async destroy(): Promise<void> {
    await this.sfu?.disconnect()
    this.sfu = null
    for (const userId of [...this.peers.keys()]) {
      this.removePeer(userId)
    }
    await this.stopScreenShare(false)
    this.screenVideoSenders.clear()
    this.screenAudioSenders.clear()
    this.localStream?.getTracks().forEach((t) => t.stop())
    this.localStream = null
    this.stopSpeakingWatch('local')
    if (this.localUserId) {
      this.stopSpeakingWatch(this.localUserId)
    }
  }
}
