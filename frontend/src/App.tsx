import { useCallback, useEffect, useRef, useState } from 'react'
import { JoinForm } from './components/JoinForm'
import { Sidebar, type RoomView } from './components/Sidebar/Sidebar'
import { StreamPreview } from './components/StreamPreview/StreamPreview'
import { Participants } from './components/Participants/Participants'
import { StreamControls } from './components/StreamControls/StreamControls'
import { SettingsView } from './views/SettingsView'
import { AboutView } from './views/AboutView'
import { SourcePicker } from './components/SourcePicker'
import { getDesktop, isDesktopApp, type DesktopCaptureSource, type DetectedGame } from './desktop'
import { SignalingClient, fetchIceConfig, uploadAvatar } from './signaling'
import { prepareAvatarFile } from './prepareAvatar'
import { ROOM_MAX_USERS } from './screenQuality'
import type { Participant, SignalMessage } from './types'
import {
  FULLSCREEN_FAILED_MESSAGE,
  messageForShareFailure,
  messageForShareRecoverFailure,
  toggleElementFullscreen,
} from './userFacingErrors'
import { WebRtcManager } from './webrtc'

type Phase = 'join' | 'connecting' | 'room'

export default function App() {
  const [phase, setPhase] = useState<Phase>('join')
  const [view, setView] = useState<RoomView>('stream')
  const [error, setError] = useState<string | null>(null)
  const [localUserId, setLocalUserId] = useState<string | null>(null)
  const [participants, setParticipants] = useState<Participant[]>([])
  const [participantCount, setParticipantCount] = useState(0)
  const [maxUsers, setMaxUsers] = useState(ROOM_MAX_USERS)
  const [channelName, setChannelName] = useState('vybe-sala')
  const [sharingScreen, setSharingScreen] = useState(false)
  const [captureNeedsReselect, setCaptureNeedsReselect] = useState(false)
  const [screenSharerId, setScreenSharerId] = useState<string | null>(null)
  const [screenStream, setScreenStream] = useState<MediaStream | null>(null)
  const [pickerOpen, setPickerOpen] = useState(false)
  const [detectedGame, setDetectedGame] = useState<DetectedGame | null>(null)

  const signalingRef = useRef<SignalingClient | null>(null)
  const webrtcRef = useRef<WebRtcManager | null>(null)
  const localUserIdRef = useRef<string | null>(null)
  const phaseRef = useRef<Phase>('join')
  const screenSharerIdRef = useRef<string | null>(null)
  const channelNameTimer = useRef<number | null>(null)
  const stageRef = useRef<HTMLElement | null>(null)
  const localDisplayNameRef = useRef('Você')
  const sharingScreenRef = useRef(false)
  const screenShareWaiter = useRef<{
    resolve: () => void
    reject: (err: Error) => void
  } | null>(null)

  useEffect(() => {
    sharingScreenRef.current = sharingScreen
  }, [sharingScreen])

  useEffect(() => {
    phaseRef.current = phase
  }, [phase])

  useEffect(() => {
    screenSharerIdRef.current = screenSharerId
  }, [screenSharerId])

  const cleanup = useCallback(async () => {
    await webrtcRef.current?.destroy()
    webrtcRef.current = null
    signalingRef.current?.close()
    signalingRef.current = null
    setScreenStream(null)
    setParticipants([])
    setLocalUserId(null)
    localUserIdRef.current = null
    setSharingScreen(false)
    setScreenSharerId(null)
    setChannelName('vybe-sala')
    setView('stream')
    if (channelNameTimer.current) {
      window.clearTimeout(channelNameTimer.current)
      channelNameTimer.current = null
    }
  }, [])

  const leaveRoom = useCallback(async () => {
    signalingRef.current?.send({ type: 'LEAVE' })
    await cleanup()
    setPhase('join')
  }, [cleanup])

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
                  micEnabled: false,
                  sharingScreen: false,
                },
              ]
        setParticipants(list)
        setParticipantCount(message.participantCount ?? list.length)
        setMaxUsers(message.maxUsers ?? ROOM_MAX_USERS)
        setScreenSharerId(message.screenSharerId ?? null)
        setChannelName(message.channelName ?? 'vybe-sala')
        setPhase('room')
        setError(null)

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
        setParticipants((prev) => {
          if (prev.some((p) => p.userId === incoming.userId)) return prev
          return [...prev, incoming]
        })
        setParticipantCount(message.participantCount ?? 0)
        setMaxUsers(message.maxUsers ?? ROOM_MAX_USERS)
        break
      }
      case 'USER_LEFT': {
        if (!message.userId) break
        const leftUserId = message.userId
        setParticipants((prev) => prev.filter((p) => p.userId !== leftUserId))
        setParticipantCount(message.participantCount ?? 0)
        setMaxUsers(message.maxUsers ?? ROOM_MAX_USERS)
        if (message.screenSharerId !== undefined) {
          setScreenSharerId(message.screenSharerId ?? null)
        }
        webrtc?.removePeer(leftUserId)
        break
      }
      case 'OFFER':
      case 'ANSWER':
      case 'ICE_CANDIDATE':
        await webrtc?.handleSignal(message)
        break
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
          webrtc?.redeliverRemoteScreen(id)
        }
        break
      }
      case 'SCREEN_SHARE_STOPPED': {
        setScreenSharerId(null)
        setSharingScreen(false)
        setCaptureNeedsReselect(false)
        setParticipants((prev) => prev.map((p) => ({ ...p, sharingScreen: false })))
        setScreenStream(null)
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

    const client = new SignalingClient({
      onOpen: () => {},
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
      onRemoteStream: (_userId, stream) => {
        const videoTracks = stream.getVideoTracks().filter((t) => t.readyState !== 'ended')
        if (videoTracks.length === 0) return
        const screen = new MediaStream(videoTracks)
        setScreenStream(screen)
        const primary = videoTracks[0]
        primary.onended = () => {
          if (screenSharerIdRef.current) return
          setScreenStream((current) => {
            if (!current) return null
            const stillLive = current
              .getVideoTracks()
              .some((t) => t.readyState !== 'ended' && t.id !== primary.id)
            return stillLive ? current : null
          })
        }
      },
      onRemoteStreamRemoved: (userId) => {
        if (screenSharerIdRef.current === userId) {
          setScreenStream(null)
          setScreenSharerId(null)
        }
      },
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
      const stream = await manager.recoverScreenShare('1080p')
      setScreenStream(stream)
      setCaptureNeedsReselect(false)
      setError(null)
    } catch (e) {
      setError(messageForShareRecoverFailure(e))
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
      const stream = await manager.startScreenShare('1080p')
      captured = true

      await new Promise<void>((resolve, reject) => {
        screenShareWaiter.current = { resolve, reject }
        signaling.send({ type: 'SCREEN_SHARE_START' })
        window.setTimeout(() => {
          if (screenShareWaiter.current) {
            screenShareWaiter.current.reject(
              new Error('Tempo esgotado ao iniciar compartilhamento.'),
            )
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
      setError(messageForShareFailure(e))
    }
  }

  async function requestStageFullscreen() {
    const stage = stageRef.current
    if (!stage) return
    try {
      await toggleElementFullscreen(stage)
    } catch {
      setError(FULLSCREEN_FAILED_MESSAGE)
    }
  }

  useEffect(() => {
    return () => {
      void cleanup()
    }
  }, [cleanup])

  useEffect(() => {
    const desktop = getDesktop()
    if (!desktop || phase !== 'room') return
    return desktop.onGameDetected((game) => {
      if (sharingScreenRef.current) return
      setDetectedGame(game)
    })
  }, [phase])

  const sharer = participants.find((p) => p.userId === screenSharerId)
  const isLive = Boolean(screenStream)
  const canStart =
    !sharingScreen && (!screenSharerId || screenSharerId === localUserId)

  if (phase === 'join' || phase === 'connecting') {
    return (
      <JoinForm onJoin={handleJoin} error={error} connecting={phase === 'connecting'} />
    )
  }

  return (
    <div className="app-shell" data-testid="room-view">
      <Sidebar
        active={view}
        connected
        roomName={channelName}
        onSelect={setView}
      />

      <div className="workspace">
        {detectedGame && !sharingScreen && (
          <p className="capture-banner room-error" role="status" data-testid="game-detected">
            Detectamos “{detectedGame.name}”. Quer transmitir essa janela?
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
            <button
              type="button"
              className="btn capture-reselect-btn"
              onClick={() => void recoverCapture()}
            >
              Selecionar jogo novamente
            </button>
          </p>
        )}

        {error && (
          <p className="error-banner room-error" role="alert" data-testid="room-error">
            {error}
            <button type="button" className="linkish" onClick={() => setError(null)}>
              Fechar
            </button>
          </p>
        )}

        <div className="workspace-main">
          <div className={view === 'stream' ? 'stage-column' : 'stage-column is-hidden'} aria-hidden={view !== 'stream'}>
            <StreamPreview
              stageRef={stageRef}
              stream={screenStream}
              sharerName={sharer?.name ?? (sharingScreen ? 'Você' : null)}
              isLocal={sharingScreen}
              isLive={isLive}
              canStart={canStart}
              onStart={() => void toggleScreen()}
              onFullscreenError={(message) => setError(message)}
            />
          </div>

          {view === 'participants' && (
            <Participants
              participants={participants}
              localUserId={localUserId}
              onAvatarPick={(userId, file) => void handleAvatarPick(userId, file)}
            />
          )}
          {view === 'settings' && <SettingsView onLeave={() => void leaveRoom()} />}
          {view === 'about' && <AboutView />}
        </div>

        <StreamControls
          roomName={channelName}
          connected
          sharing={sharingScreen}
          isLive={isLive}
          onRoomNameChange={handleChannelNameChange}
          onToggleShare={() => void toggleScreen()}
          onFullscreen={() => void requestStageFullscreen()}
        />
      </div>

      {pickerOpen && (
        <SourcePicker
          onPick={(source) => void handlePickSource(source)}
          onCancel={() => setPickerOpen(false)}
        />
      )}

      <span className="sr-only" data-testid="capacity">
        {participantCount}/{maxUsers} conectados
      </span>
    </div>
  )
}
