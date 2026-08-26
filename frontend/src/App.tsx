import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { JoinForm } from './components/JoinForm'
import { ParticipantList } from './components/ParticipantList'
import { RemoteAudio } from './components/RemoteAudio'
import { ScreenStage } from './components/ScreenStage'
import { VoiceDock } from './components/VoiceDock'
import { listAudioInputs, type AudioInputDevice } from './audioConstraints'
import { getDesktop, isDesktopApp, type DesktopCaptureSource, type DetectedGame } from './desktop'
import { SourcePicker } from './components/SourcePicker'
import { SignalingClient, fetchIceConfig, uploadAvatar } from './signaling'
import { prepareAvatarFile } from './prepareAvatar'
import { DEFAULT_SCREEN_QUALITY, ROOM_MAX_USERS, type ScreenQualityId } from './screenQuality'
import { isSoundboardId, playRoomSound, preloadRoomSounds, SOUNDBOARD_COOLDOWN_MS } from './roomSounds'
import type { Participant, SignalMessage } from './types'
import { WebRtcManager } from './webrtc'

type Phase = 'join' | 'connecting' | 'room'

export default function App() {
  const [phase, setPhase] = useState<Phase>('join')
  const [error, setError] = useState<string | null>(null)
  const [localUserId, setLocalUserId] = useState<string | null>(null)
  const [participants, setParticipants] = useState<Participant[]>([])
  const [participantCount, setParticipantCount] = useState(0)
  const [maxUsers, setMaxUsers] = useState(ROOM_MAX_USERS)
  const [micEnabled, setMicEnabled] = useState(true)
  const [deafened, setDeafened] = useState(false)
  const [noiseSuppression, setNoiseSuppression] = useState(true)
  const [channelName, setChannelName] = useState('sala-geral')
  const [sharingScreen, setSharingScreen] = useState(false)
  const [captureNeedsReselect, setCaptureNeedsReselect] = useState(false)
  const [screenSharerId, setScreenSharerId] = useState<string | null>(null)
  const [remoteStreams, setRemoteStreams] = useState<Map<string, MediaStream>>(new Map())
  const [screenStream, setScreenStream] = useState<MediaStream | null>(null)
  const [speakingIds, setSpeakingIds] = useState<Set<string>>(new Set())
  const [screenQuality, setScreenQuality] = useState<ScreenQualityId>(DEFAULT_SCREEN_QUALITY)
  const [outputVolume, setOutputVolume] = useState(1)
  const [shareVolume, setShareVolume] = useState(0.35)
  const [pickerOpen, setPickerOpen] = useState(false)
  const [detectedGame, setDetectedGame] = useState<DetectedGame | null>(null)
  const [micAvailable, setMicAvailable] = useState(true)
  const [audioInputs, setAudioInputs] = useState<AudioInputDevice[]>([])
  const [audioInputId, setAudioInputId] = useState<string>('')

  const signalingRef = useRef<SignalingClient | null>(null)
  const webrtcRef = useRef<WebRtcManager | null>(null)
  const localUserIdRef = useRef<string | null>(null)
  const phaseRef = useRef<Phase>('join')
  const screenSharerIdRef = useRef<string | null>(null)
  const channelNameTimer = useRef<number | null>(null)
  const micBeforeDeafen = useRef(true)
  const stageRef = useRef<HTMLElement | null>(null)
  const localDisplayNameRef = useRef('Você')
  const screenShareWaiter = useRef<{
    resolve: () => void
    reject: (err: Error) => void
  } | null>(null)

  const screenQualityRef = useRef<ScreenQualityId>(DEFAULT_SCREEN_QUALITY)
  const sharingScreenRef = useRef(false)
  const deafenedRef = useRef(false)
  const lastSoundboardAtRef = useRef(0)

  useEffect(() => {
    sharingScreenRef.current = sharingScreen
  }, [sharingScreen])

  useEffect(() => {
    deafenedRef.current = deafened
  }, [deafened])

  useEffect(() => {
    phaseRef.current = phase
  }, [phase])

  useEffect(() => {
    screenSharerIdRef.current = screenSharerId
  }, [screenSharerId])

  useEffect(() => {
    screenQualityRef.current = screenQuality
  }, [screenQuality])

  const refreshAudioInputs = useCallback(async () => {
    const devices = await listAudioInputs()
    setAudioInputs(devices)
    const active = webrtcRef.current?.getAudioInputId() ?? ''
    setAudioInputId(devices.some((d) => d.deviceId === active) ? active : '')
  }, [])

  const updateSpeaking = useCallback((userId: string, speaking: boolean) => {
    setSpeakingIds((prev) => {
      const next = new Set(prev)
      if (speaking) next.add(userId)
      else next.delete(userId)
      return next
    })
  }, [])

  const cleanup = useCallback(async () => {
    await webrtcRef.current?.destroy()
    webrtcRef.current = null
    signalingRef.current?.close()
    signalingRef.current = null
    setRemoteStreams(new Map())
    setScreenStream(null)
    setParticipants([])
    setLocalUserId(null)
    localUserIdRef.current = null
    setSharingScreen(false)
    setScreenSharerId(null)
    setSpeakingIds(new Set())
    setMicEnabled(true)
    setDeafened(false)
    setNoiseSuppression(true)
    setChannelName('sala-geral')
    setMicAvailable(true)
    setAudioInputs([])
    setAudioInputId('')
    if (channelNameTimer.current) {
      window.clearTimeout(channelNameTimer.current)
      channelNameTimer.current = null
    }
  }, [])

  const leaveRoom = useCallback(async () => {
    if (phaseRef.current === 'room' && !deafenedRef.current) {
      playRoomSound('leave')
    }
    signalingRef.current?.send({ type: 'LEAVE' })
    await cleanup()
    setPhase('join')
  }, [cleanup])

  const playCue = (id: 'join' | 'leave' | 'shareStart' | 'shareStop' | 'strima') => {
    if (deafenedRef.current) return
    playRoomSound(id)
  }

  const handleSignalRef = useRef<(message: SignalMessage) => Promise<void>>(async () => {})

  handleSignalRef.current = async (message: SignalMessage) => {
    const webrtc = webrtcRef.current

    switch (message.type) {
      case 'JOINED': {
        const me = message.userId!
        setLocalUserId(me)
        localUserIdRef.current = me
        const incoming = message.participants ?? []
        const list =
          incoming.length > 0
            ? incoming
            : [
                {
                  userId: me,
                  name: localDisplayNameRef.current,
                  micEnabled: true,
                  sharingScreen: false,
                },
              ]
        setParticipants(list)
        setParticipantCount(message.participantCount ?? list.length)
        setMaxUsers(message.maxUsers ?? ROOM_MAX_USERS)
        setScreenSharerId(message.screenSharerId ?? null)
        setChannelName(message.channelName ?? 'sala-geral')
        setPhase('room')
        setError(null)
        preloadRoomSounds()
        playCue('join')

        try {
          const iceServers = await fetchIceConfig()
          const manager = webrtcRef.current
          if (!manager) return
          await manager.init(
            iceServers,
            me,
            message.livekitUrl && message.livekitToken
              ? { url: message.livekitUrl, token: message.livekitToken }
              : null,
          )

          const hasMic = manager.hasMicrophone()
          setMicAvailable(hasMic)
          setMicEnabled(hasMic)
          await refreshAudioInputs()
          if (!hasMic) {
            setError(
              'Nenhum microfone disponível — você entrou no modo somente ouvir. Conecte o fone e escolha a entrada na barra inferior.',
            )
          }

          if (!manager.usesSfu()) {
            for (const p of message.participants ?? []) {
              if (p.userId !== me) {
                await manager.connectToPeer(p.userId, true)
              }
            }
          }
        } catch (e) {
          console.error(e)
          setError(e instanceof Error ? e.message : 'Falha ao iniciar mídia.')
          await leaveRoom()
        }
        break
      }
      case 'USER_JOINED': {
        if (!message.participant) break
        const incoming = message.participant
        let added = false
        setParticipants((prev) => {
          if (prev.some((p) => p.userId === incoming.userId)) return prev
          added = true
          return [...prev, incoming]
        })
        setParticipantCount(message.participantCount ?? 0)
        setMaxUsers(message.maxUsers ?? ROOM_MAX_USERS)
        if (added) playCue('join')
        break
      }
      case 'USER_LEFT': {
        if (!message.userId) break
        const leftUserId = message.userId
        if (leftUserId !== localUserIdRef.current) {
          playCue('leave')
        }
        setParticipants((prev) => prev.filter((p) => p.userId !== leftUserId))
        setParticipantCount(message.participantCount ?? 0)
        setMaxUsers(message.maxUsers ?? ROOM_MAX_USERS)
        if (message.screenSharerId !== undefined) {
          setScreenSharerId(message.screenSharerId ?? null)
        }
        webrtc?.removePeer(leftUserId)
        setRemoteStreams((prev) => {
          const next = new Map(prev)
          next.delete(leftUserId)
          return next
        })
        break
      }
      case 'OFFER':
      case 'ANSWER':
      case 'ICE_CANDIDATE':
        await webrtc?.handleSignal(message)
        break
      case 'MIC_STATE': {
        if (!message.userId || message.micEnabled === undefined) break
        setParticipants((prev) =>
          prev.map((p) =>
            p.userId === message.userId ? { ...p, micEnabled: message.micEnabled! } : p,
          ),
        )
        break
      }
      case 'CHANNEL_NAME_UPDATED': {
        if (message.channelName) setChannelName(message.channelName)
        break
      }
      case 'AVATAR_UPDATED': {
        if (!message.userId || !message.avatarUrl) break
        setParticipants((prev) =>
          prev.map((p) =>
            p.userId === message.userId ? { ...p, avatarUrl: message.avatarUrl } : p,
          ),
        )
        break
      }
      case 'SCREEN_SHARE_STARTED': {
        const id = message.userId ?? message.screenSharerId ?? null
        setScreenSharerId(id)
        setParticipants((prev) =>
          prev.map((p) => ({ ...p, sharingScreen: p.userId === id })),
        )
        if (id === localUserIdRef.current) {
          screenShareWaiter.current?.resolve()
          screenShareWaiter.current = null
        } else if (id) {
          // A restarted share reuses the existing track, so nothing new arrives
          // over the connection and the stage has to be filled from what we hold.
          webrtc?.redeliverRemoteScreen(id)
        }
        playCue('shareStart')
        break
      }
      case 'SCREEN_SHARE_STOPPED': {
        setScreenSharerId(null)
        setSharingScreen(false)
        setCaptureNeedsReselect(false)
        setParticipants((prev) => prev.map((p) => ({ ...p, sharingScreen: false })))
        setScreenStream(null)
        if (phaseRef.current === 'room') {
          playCue('shareStop')
        }
        break
      }
      case 'SOUND_PLAYED': {
        if (isSoundboardId(message.soundId)) {
          playCue(message.soundId)
        }
        break
      }
      case 'ERROR': {
        const msg = message.message ?? 'Erro desconhecido.'
        setError(msg)
        if (screenShareWaiter.current) {
          screenShareWaiter.current.reject(new Error(msg))
          screenShareWaiter.current = null
        }
        if (msg.includes('compartilhando')) {
          await webrtc?.stopScreenShare(false)
          setSharingScreen(false)
          setScreenStream(null)
        }
        if (phaseRef.current === 'connecting') {
          await cleanup()
          setPhase('join')
        }
        break
      }
      default:
        break
    }
  }

  function handleJoin(name: string, token: string) {
    setError(null)
    setPhase('connecting')
    localDisplayNameRef.current = name.trim() || 'Você'
    preloadRoomSounds()

    const client = new SignalingClient({
      onOpen: () => {
        // JOIN is sent automatically via setJoinPayload
      },
      onMessage: (msg) => {
        void handleSignalRef.current(msg)
      },
      onReconnecting: (attempt) => {
        setError(`Reconectando… (tentativa ${attempt})`)
      },
      onClose: () => {
        void (async () => {
          if (phaseRef.current === 'join') return
          await cleanup()
          setPhase('join')
          setError('Conexão perdida. Entre novamente.')
        })()
      },
      onError: (msg) => setError(msg),
    })

    const manager = new WebRtcManager({
      signaling: client,
      onRemoteStream: (userId, stream) => {
        const videoTracks = stream.getVideoTracks().filter((t) => t.readyState !== 'ended')
        const audioTracks = stream.getAudioTracks().filter((t) => t.readyState !== 'ended')

        // Screen share stream (video ± tab audio) — keep out of the voice mix.
        if (videoTracks.length > 0) {
          const screen = new MediaStream([...videoTracks, ...audioTracks])
          setScreenStream(screen)
          const primary = videoTracks[0]
          primary.onended = () => {
            // Keep stage while a sharer is still active — they may recover after fullscreen.
            if (screenSharerIdRef.current) return
            setScreenStream((current) => {
              if (!current) return null
              const stillLive = current
                .getVideoTracks()
                .some((t) => t.readyState !== 'ended' && t.id !== primary.id)
              return stillLive ? current : null
            })
          }
          return
        }

        // Mic-only audio
        if (audioTracks.length === 0) return
        setRemoteStreams((prev) => {
          const next = new Map(prev)
          const existing = next.get(userId)
          if (existing) {
            audioTracks.forEach((track) => {
              if (!existing.getTracks().some((t) => t.id === track.id)) {
                existing.addTrack(track)
              }
            })
            next.set(userId, existing)
          } else {
            next.set(userId, new MediaStream(audioTracks))
          }
          return next
        })
      },
      onRemoteStreamRemoved: (userId) => {
        setRemoteStreams((prev) => {
          const next = new Map(prev)
          next.delete(userId)
          return next
        })
        if (screenSharerIdRef.current === userId) {
          setScreenStream(null)
          setScreenSharerId(null)
        }
      },
      onSpeakingChange: updateSpeaking,
      onScreenShareEnded: () => {
        setSharingScreen(false)
        setScreenStream(null)
        setCaptureNeedsReselect(false)
      },
      onCaptureInterrupted: (info) => {
        setCaptureNeedsReselect(true)
        setError(
          `${info.message} Se o jogo entrou em fullscreen exclusivo, selecione a janela novamente.`,
        )
      },
      onCaptureResumed: () => {
        setCaptureNeedsReselect(false)
        setError(null)
      },
      onError: (msg) => setError(msg),
    })

    signalingRef.current = client
    webrtcRef.current = manager
    client.setJoinPayload(name, token)
    client.connect()
  }

  async function handleAudioInputChange(deviceId: string) {
    const manager = webrtcRef.current
    if (!manager) return
    const previous = audioInputId
    setAudioInputId(deviceId)
    const ok = await manager.setAudioInput(deviceId || null)
    if (!ok) {
      setAudioInputId(previous)
      setError('Não foi possível usar essa entrada de áudio.')
      return
    }
    setMicAvailable(manager.hasMicrophone())
    setMicEnabled(manager.isMicEnabled())
    setError(null)
    await refreshAudioInputs()
  }

  async function toggleMic() {
    if (!micAvailable) {
      const manager = webrtcRef.current
      const acquired = (await manager?.enableMicrophone()) ?? false
      setMicAvailable(acquired)
      if (!acquired) {
        setError('Nenhum microfone detectado. Conecte o fone e permita o acesso no navegador.')
        return
      }
      setMicEnabled(true)
      await manager?.setMicEnabled(true)
      await refreshAudioInputs()
      setError(null)
      const me = localUserIdRef.current
      if (me) {
        setParticipants((prev) =>
          prev.map((p) => (p.userId === me ? { ...p, micEnabled: true } : p)),
        )
      }
      return
    }

    if (deafened) {
      setDeafened(false)
      const restore = micBeforeDeafen.current
      setMicEnabled(restore)
      await webrtcRef.current?.setMicEnabled(restore)
      const me = localUserIdRef.current
      if (me) {
        setParticipants((prev) =>
          prev.map((p) => (p.userId === me ? { ...p, micEnabled: restore } : p)),
        )
      }
      return
    }
    const next = !micEnabled
    setMicEnabled(next)
    await webrtcRef.current?.setMicEnabled(next)
    const me = localUserIdRef.current
    if (me) {
      setParticipants((prev) =>
        prev.map((p) => (p.userId === me ? { ...p, micEnabled: next } : p)),
      )
    }
  }

  async function toggleDeafen() {
    const next = !deafened
    if (next) {
      micBeforeDeafen.current = micEnabled
      setDeafened(true)
      setMicEnabled(false)
      await webrtcRef.current?.setMicEnabled(false)
      const me = localUserIdRef.current
      if (me) {
        setParticipants((prev) =>
          prev.map((p) => (p.userId === me ? { ...p, micEnabled: false } : p)),
        )
      }
    } else {
      setDeafened(false)
      const restore = micBeforeDeafen.current
      setMicEnabled(restore)
      await webrtcRef.current?.setMicEnabled(restore)
      const me = localUserIdRef.current
      if (me) {
        setParticipants((prev) =>
          prev.map((p) => (p.userId === me ? { ...p, micEnabled: restore } : p)),
        )
      }
    }
  }

  async function toggleNoise() {
    const next = !noiseSuppression
    setNoiseSuppression(next)
    await webrtcRef.current?.setNoiseSuppression(next)
  }

  function handleChannelNameChange(name: string) {
    setChannelName(name)
    if (channelNameTimer.current) {
      window.clearTimeout(channelNameTimer.current)
    }
    channelNameTimer.current = window.setTimeout(() => {
      signalingRef.current?.send({ type: 'SET_CHANNEL_NAME', channelName: name })
    }, 400)
  }

  async function handleAvatarPick(_userId: string, file: File) {
    const me = localUserIdRef.current
    if (!me) return
    try {
      const prepared = await prepareAvatarFile(file)
      const url = await uploadAvatar(me, prepared)
      setParticipants((prev) =>
        prev.map((p) => (p.userId === me ? { ...p, avatarUrl: url } : p)),
      )
      setError(null)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Falha ao enviar avatar.')
    }
  }

  async function recoverCapture() {
    const manager = webrtcRef.current
    if (!manager || !sharingScreen) return
    try {
      const stream = await manager.recoverScreenShare(screenQualityRef.current)
      setScreenStream(stream)
      setCaptureNeedsReselect(false)
      setError(null)
    } catch (e) {
      if (e instanceof DOMException && e.name === 'NotAllowedError') {
        setError('Seleção cancelada. Clique em “Selecionar jogo novamente” para retomar.')
      } else if (e instanceof Error) {
        setError(e.message)
      } else {
        setError('Não foi possível retomar a captura.')
      }
    }
  }

  async function toggleScreen() {
    const manager = webrtcRef.current
    const signaling = signalingRef.current
    if (!manager || !signaling) return

    if (sharingScreen) {
      await manager.stopScreenShare(true)
      setSharingScreen(false)
      setScreenStream(null)
      setScreenSharerId(null)
      setCaptureNeedsReselect(false)
      return
    }

    if (screenSharerIdRef.current && screenSharerIdRef.current !== localUserIdRef.current) {
      setError('Outra pessoa já está compartilhando a tela.')
      return
    }

    // Desktop shows our own game list; the browser opens Chrome's picker.
    if (isDesktopApp()) {
      setPickerOpen(true)
      return
    }

    await beginScreenShare()
  }

  async function handlePickSource(source: DesktopCaptureSource) {
    setPickerOpen(false)
    setDetectedGame(null)
    await getDesktop()?.selectSource(source.id)
    await beginScreenShare()
  }

  async function shareDetectedGame(game: DetectedGame) {
    setDetectedGame(null)
    if (sharingScreenRef.current) return
    if (screenSharerIdRef.current && screenSharerIdRef.current !== localUserIdRef.current) {
      setError('Outra pessoa já está compartilhando a tela.')
      return
    }
    await getDesktop()?.selectSource(game.id)
    await beginScreenShare()
  }

  async function beginScreenShare() {
    const manager = webrtcRef.current
    const signaling = signalingRef.current
    if (!manager || !signaling) return

    let captured = false
    try {
      const stream = await manager.startScreenShare(screenQualityRef.current)
      captured = true

      await new Promise<void>((resolve, reject) => {
        screenShareWaiter.current = { resolve, reject }
        signaling.send({ type: 'SCREEN_SHARE_START' })
        window.setTimeout(() => {
          if (screenShareWaiter.current) {
            screenShareWaiter.current.reject(new Error('Tempo esgotado ao iniciar compartilhamento.'))
            screenShareWaiter.current = null
          }
        }, 8_000)
      })

      setScreenStream(stream)
      setSharingScreen(true)
      setCaptureNeedsReselect(false)
      setError(null)
    } catch (e) {
      if (captured) {
        await manager.stopScreenShare(false)
        signaling.send({ type: 'SCREEN_SHARE_STOP' })
      }
      setSharingScreen(false)
      setScreenStream(null)
      setCaptureNeedsReselect(false)
      if (e instanceof DOMException && e.name === 'NotAllowedError') {
        setError(
          'Compartilhamento cancelado. Se o jogo não aparecer na lista de janelas, ele minimizou ao sair do fullscreen — use o modo "em janela sem bordas" (borderless) para que ele continue listado.',
        )
      } else if (e instanceof Error) {
        setError(e.message)
      } else {
        setError('Não foi possível compartilhar o jogo/aplicativo.')
      }
    }
  }

  async function requestStageFullscreen() {
    const stage = stageRef.current
    if (!stage) return
    try {
      if (document.fullscreenElement === stage) {
        await document.exitFullscreen()
      } else {
        await stage.requestFullscreen()
      }
    } catch {
      // ignore
    }
  }

  useEffect(() => {
    return () => {
      void cleanup()
    }
  }, [cleanup])

  // Desktop shell tells us when a game window shows up.
  useEffect(() => {
    const desktop = getDesktop()
    if (!desktop || phase !== 'room') return
    return desktop.onGameDetected((game) => {
      if (sharingScreenRef.current) return
      setDetectedGame(game)
    })
  }, [phase])

  // Keep the input list fresh when a headset is plugged in or removed.
  useEffect(() => {
    if (phase !== 'room') return
    const devices = navigator.mediaDevices
    if (!devices?.addEventListener) return
    const onChange = () => void refreshAudioInputs()
    devices.addEventListener('devicechange', onChange)
    return () => devices.removeEventListener('devicechange', onChange)
  }, [phase, refreshAudioInputs])

  const sharer = participants.find((p) => p.userId === screenSharerId)
  const displayScreenStream = screenStream
  const isLive = Boolean(displayScreenStream)
  const screenAudioStream = useMemo(() => {
    if (!displayScreenStream || sharingScreen) return null
    const tracks = displayScreenStream.getAudioTracks().filter((t) => t.readyState !== 'ended')
    return tracks.length > 0 ? new MediaStream(tracks) : null
  }, [displayScreenStream, sharingScreen])

  if (phase === 'join' || phase === 'connecting') {
    return (
      <JoinForm
        onJoin={handleJoin}
        error={error}
        connecting={phase === 'connecting'}
      />
    )
  }

  return (
    <div className="app-shell" data-testid="room-view">
      <header className="top-bar">
        <div className="top-brand">
          <img src="/logo-mark.png" alt="" className="top-logo" />
          <span className="top-brand-name">DISCÓRDIA</span>
        </div>
        <div className="top-channel">
          <span className="top-channel-icon" aria-hidden>
            🔊
          </span>
          <input
            className="top-channel-input"
            data-testid="channel-name-input"
            value={channelName}
            maxLength={48}
            title="Editar nome do canal"
            aria-label="Nome do canal"
            onChange={(e) => handleChannelNameChange(e.target.value)}
          />
          <span className="top-online-dot" aria-hidden />
          <span className="top-capacity" data-testid="capacity">
            {participantCount}/{maxUsers} conectados
          </span>
        </div>
        <div className="top-spacer" />
      </header>

      <div className="room-layout">
        {detectedGame && !sharingScreen && (
          <p className="capture-banner room-error" role="status" data-testid="game-detected">
            Detectamos “{detectedGame.name}”. Quer transmitir esse jogo?
            <span className="capture-banner-actions">
              <button
                type="button"
                className="btn capture-reselect-btn"
                onClick={() => void shareDetectedGame(detectedGame)}
              >
                Transmitir
              </button>
              <button type="button" className="linkish" onClick={() => setDetectedGame(null)}>
                Ignorar
              </button>
            </span>
          </p>
        )}

        {captureNeedsReselect && sharingScreen && (
          <p className="capture-banner room-error" role="status" data-testid="capture-reselect">
            Captura interrompida (fullscreen exclusivo, mudança de resolução ou janela fechada).
            Selecione o mesmo jogo/janela de novo — a transmissão na sala continua.
            <button type="button" className="btn capture-reselect-btn" onClick={() => void recoverCapture()}>
              Selecionar jogo novamente
            </button>
          </p>
        )}

        {error && (
          <p className="error-banner room-error" role="alert">
            {error}
            <button type="button" className="linkish" onClick={() => setError(null)}>
              Fechar
            </button>
          </p>
        )}

        <div className="room-layout-main">
          <div className="stage-column">
            <ScreenStage
              stageRef={stageRef}
              stream={displayScreenStream}
              sharerName={sharer?.name ?? (sharingScreen ? 'Você' : null)}
              isLocal={sharingScreen}
              channelName={channelName}
              screenQuality={screenQuality}
              isLive={isLive}
            />
          </div>

          <ParticipantList
            participants={participants}
            localUserId={localUserId}
            speakingIds={speakingIds}
            onAvatarPick={(userId, file) => void handleAvatarPick(userId, file)}
          />
        </div>
      </div>

      <VoiceDock
        channelName={channelName}
        micEnabled={micEnabled}
        deafened={deafened}
        noiseSuppression={noiseSuppression}
        sharingScreen={sharingScreen}
        micAvailable={micAvailable}
        audioInputs={audioInputs}
        audioInputId={audioInputId}
        onAudioInputChange={(id) => void handleAudioInputChange(id)}
        screenQuality={screenQuality}
        outputVolume={outputVolume}
        shareVolume={shareVolume}
        hasShareAudio={Boolean(screenAudioStream)}
        onToggleMic={() => void toggleMic()}
        onToggleDeafen={() => void toggleDeafen()}
        onToggleNoise={() => void toggleNoise()}
        onToggleScreen={() => void toggleScreen()}
        onScreenQualityChange={setScreenQuality}
        onOutputVolumeChange={setOutputVolume}
        onShareVolumeChange={setShareVolume}
        onFullscreen={() => void requestStageFullscreen()}
        onLeave={() => void leaveRoom()}
        onPlayStrima={() => {
          const now = Date.now()
          if (now - lastSoundboardAtRef.current < SOUNDBOARD_COOLDOWN_MS) return
          lastSoundboardAtRef.current = now
          signalingRef.current?.send({ type: 'PLAY_SOUND', soundId: 'strima' })
        }}
      />

      {pickerOpen && (
        <SourcePicker
          onPick={(source) => void handlePickSource(source)}
          onCancel={() => setPickerOpen(false)}
        />
      )}

      <div className="hidden-audio">
        {[...remoteStreams.entries()].map(([userId, stream]) =>
          stream.getAudioTracks().length > 0 ? (
            <RemoteAudio
              key={`voice-${userId}`}
              stream={stream}
              muted={deafened}
              volume={outputVolume}
            />
          ) : null,
        )}
        {screenAudioStream && (
          <RemoteAudio
            key="screen-share-audio"
            stream={screenAudioStream}
            muted={deafened}
            volume={shareVolume}
          />
        )}
      </div>
    </div>
  )
}
