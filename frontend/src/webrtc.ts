import type { SignalMessage } from './types'
import type { SignalingClient } from './signaling'
import { getProcessedMicrophoneStream } from './audioConstraints'
import {
  displayMediaConstraints,
  getScreenQuality,
  type ScreenQualityId,
} from './screenQuality'

type PeerMap = Map<string, RTCPeerConnection>

/**
 * Full-mesh WebRTC: each local peer connects to every remote participant.
 * Audio uses getUserMedia; screen uses getDisplayMedia and replaces/adds a video track.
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
  private onError: (message: string) => void
  private audioContexts = new Map<string, { ctx: AudioContext; analyser: AnalyserNode; raf: number }>()
  private makingOffer = new Set<string>()
  private ignoreOffer = new Set<string>()

  constructor(options: {
    signaling: SignalingClient
    onRemoteStream: (userId: string, stream: MediaStream) => void
    onRemoteStreamRemoved: (userId: string) => void
    onSpeakingChange: (userId: string, speaking: boolean) => void
    onScreenShareEnded: () => void
    onError: (message: string) => void
  }) {
    this.signaling = options.signaling
    this.onRemoteStream = options.onRemoteStream
    this.onRemoteStreamRemoved = options.onRemoteStreamRemoved
    this.onSpeakingChange = options.onSpeakingChange
    this.onScreenShareEnded = options.onScreenShareEnded
    this.onError = options.onError
  }

  async init(iceServers: RTCIceServer[], localUserId: string): Promise<void> {
    this.iceServers = iceServers
    this.localUserId = localUserId

    // Drop peer links from a previous WS session (reconnect)
    for (const id of [...this.peers.keys()]) {
      this.removePeer(id)
    }

    if (!this.localStream) {
      this.localStream = await getProcessedMicrophoneStream()
      this.watchSpeaking('local', this.localStream)
    }
  }

  getLocalStream(): MediaStream | null {
    return this.localStream
  }

  isMicEnabled(): boolean {
    return this.micEnabled
  }

  async setMicEnabled(enabled: boolean): Promise<void> {
    this.micEnabled = enabled
    this.localStream?.getAudioTracks().forEach((track) => {
      track.enabled = enabled
    })
    this.signaling.send({ type: 'MIC_STATE', micEnabled: enabled })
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
    if (this.peers.has(remoteUserId) || remoteUserId === this.localUserId) {
      return
    }

    const pc = this.createPeerConnection(remoteUserId)
    this.peers.set(remoteUserId, pc)

    if (this.localStream) {
      for (const track of this.localStream.getTracks()) {
        pc.addTrack(track, this.localStream)
      }
    }
    if (this.screenStream) {
      for (const track of this.screenStream.getVideoTracks()) {
        pc.addTrack(track, this.screenStream)
      }
    }

    if (initiator) {
      await this.createAndSendOffer(remoteUserId, pc)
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

    await pc.setRemoteDescription({ type: 'offer', sdp })
    const answer = await pc.createAnswer()
    await pc.setLocalDescription(answer)
    this.signaling.send({
      type: 'ANSWER',
      targetUserId: remoteUserId,
      sdp: answer.sdp,
    })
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

  async startScreenShare(qualityId: ScreenQualityId = '1080p'): Promise<MediaStream> {
    const preset = getScreenQuality(qualityId)
    let stream: MediaStream
    try {
      stream = await navigator.mediaDevices.getDisplayMedia(displayMediaConstraints(preset))
    } catch (e) {
      // User cancelled the picker
      if (e instanceof DOMException && e.name === 'NotAllowedError') {
        throw e
      }
      // Some environments reject audio constraints — retry video-only.
      console.warn('Screen share audio unavailable, using video only.', e)
      stream = await navigator.mediaDevices.getDisplayMedia({
        video: displayMediaConstraints(preset).video,
        audio: false,
      })
    }
    this.screenStream = stream

    const videoTrack = stream.getVideoTracks()[0]
    videoTrack.contentHint = 'detail'
    videoTrack.onended = () => {
      void this.stopScreenShare(true)
    }

    // Soften post-capture constraints — hard max has caused black frames on some GPUs.
    try {
      await videoTrack.applyConstraints({
        width: { ideal: preset.width },
        height: { ideal: preset.height },
        frameRate: { ideal: preset.frameRate },
      })
    } catch {
      // Constraints are best-effort
    }

    for (const [, pc] of this.peers) {
      const videoSender =
        pc.getSenders().find((s) => s.track?.kind === 'video') ??
        pc.getTransceivers().find((t) => t.receiver.track?.kind === 'video')?.sender ??
        null

      if (videoSender) {
        await videoSender.replaceTrack(videoTrack)
        await this.applyVideoEncoding(videoSender, preset.maxBitrate, preset.frameRate)
      } else {
        const newSender = pc.addTrack(videoTrack, stream)
        await this.applyVideoEncoding(newSender, preset.maxBitrate, preset.frameRate)
      }

      // Screen/tab audio (if the user enabled it in the browser picker)
      for (const audioTrack of stream.getAudioTracks()) {
        const alreadySending = pc.getSenders().some((s) => s.track?.id === audioTrack.id)
        if (!alreadySending) {
          pc.addTrack(audioTrack, stream)
        }
      }
    }

    // Renegotiate so the remote peer creates a video receiver for the new track.
    for (const [remoteUserId, pc] of this.peers) {
      await this.createAndSendOffer(remoteUserId, pc)
    }

    return stream
  }

  private async applyVideoEncoding(
    sender: RTCRtpSender,
    maxBitrate: number,
    maxFramerate: number,
  ): Promise<void> {
    try {
      const params = sender.getParameters()
      if (!params.encodings || params.encodings.length === 0) {
        params.encodings = [{}]
      }
      params.encodings[0].maxBitrate = maxBitrate
      params.encodings[0].maxFramerate = maxFramerate
      await sender.setParameters(params)
    } catch {
      // Encoding limits are best-effort across browsers
    }
  }

  /** Notify peers/server that local screen share tracks were removed. */
  async stopScreenShare(notifyServer = true): Promise<void> {
    const screenTracks = this.screenStream?.getTracks() ?? []
    const screenTrackIds = new Set(screenTracks.map((t) => t.id))

    for (const track of screenTracks) {
      track.onended = null
      track.stop()
    }
    this.screenStream = null

    for (const [, pc] of this.peers) {
      for (const sender of pc.getSenders()) {
        if (!sender.track) continue
        if (sender.track.kind === 'video' || screenTrackIds.has(sender.track.id)) {
          await sender.replaceTrack(null)
        }
      }
    }

    if (notifyServer) {
      this.signaling.send({ type: 'SCREEN_SHARE_STOP' })
      this.onScreenShareEnded()
    }
  }

  removePeer(remoteUserId: string): void {
    const pc = this.peers.get(remoteUserId)
    if (pc) {
      pc.close()
      this.peers.delete(remoteUserId)
    }
    this.stopSpeakingWatch(remoteUserId)
    this.onRemoteStreamRemoved(remoteUserId)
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
    for (const userId of [...this.peers.keys()]) {
      this.removePeer(userId)
    }
    await this.stopScreenShare(false)
    this.localStream?.getTracks().forEach((t) => t.stop())
    this.localStream = null
    this.stopSpeakingWatch('local')
    if (this.localUserId) {
      this.stopSpeakingWatch(this.localUserId)
    }
  }
}
