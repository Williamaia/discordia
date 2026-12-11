import { useCallback, useEffect, useRef, useState, type RefObject } from 'react'
import { Logo } from '../Logo/Logo'
import { ParticleField } from '../../animations/ParticleField'
import { IconExpand, IconScreen } from '../Icons'
import { FULLSCREEN_FAILED_MESSAGE, toggleElementFullscreen } from '../../userFacingErrors'

interface StreamPreviewProps {
  stream: MediaStream | null
  sharerName: string | null
  isLocal: boolean
  isLive: boolean
  canStart: boolean
  onStart: () => void
  stageRef?: RefObject<HTMLElement | null>
  onFullscreenError?: (message: string) => void
}

export function StreamPreview({
  stream,
  sharerName,
  isLocal,
  canStart,
  onStart,
  stageRef: externalRef,
  onFullscreenError,
}: StreamPreviewProps) {
  const internalRef = useRef<HTMLElement>(null)
  const stageRef = externalRef ?? internalRef
  const videoRef = useRef<HTMLVideoElement>(null)
  const [isFullscreen, setIsFullscreen] = useState(false)

  useEffect(() => {
    const el = videoRef.current
    if (!el) return
    if (!stream) {
      el.srcObject = null
      return
    }
    el.srcObject = stream
    el.muted = true
    void el.play().catch(() => {
      window.setTimeout(() => {
        void el.play().catch(() => {})
      }, 100)
    })
  }, [stream])

  useEffect(() => {
    const onChange = () => {
      setIsFullscreen(document.fullscreenElement === stageRef.current)
    }
    document.addEventListener('fullscreenchange', onChange)
    return () => document.removeEventListener('fullscreenchange', onChange)
  }, [stageRef])

  const toggleFullscreen = useCallback(async () => {
    const stage = stageRef.current
    if (!stage) return
    try {
      await toggleElementFullscreen(stage)
    } catch {
      onFullscreenError?.(FULLSCREEN_FAILED_MESSAGE)
    }
  }, [stageRef, onFullscreenError])

  const hasStream = Boolean(stream)
  const label = sharerName ?? (isLocal ? 'Você' : 'Alguém')

  return (
    <section ref={stageRef} className="stage-card" data-testid="screen-stage">
      {hasStream && (
        <div className="stage-live-chrome">
          <span className="live-badge">AO VIVO</span>
          <span className="quality-fixed" data-testid="quality-badge">
            1080p
          </span>
          <span className="stage-sharer">{label} está transmitindo</span>
        </div>
      )}

      <div className={`stage-viewport${hasStream ? ' has-stream' : ''}`}>
        {hasStream ? (
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="screen-video"
            onDoubleClick={() => void toggleFullscreen()}
          />
        ) : (
          <div className="stage-empty">
            <div className="stage-idle-bg graffiti-drift" aria-hidden />
            <ParticleField />
            <Logo variant="horizontal" className="stage-empty-logo" />
            <p className="stage-invite">Compartilhe sua tela com o mundo</p>
            <button
              type="button"
              className="btn primary"
              data-testid="stage-start"
              disabled={!canStart}
              onClick={onStart}
            >
              <IconScreen size={16} />
              Iniciar transmissão
            </button>
          </div>
        )}
        {hasStream && (
          <button
            type="button"
            className="stage-fs-float"
            onClick={() => void toggleFullscreen()}
            data-testid="fullscreen-button"
            title={isFullscreen ? 'Sair da tela cheia' : 'Tela cheia'}
          >
            <IconExpand size={16} />
          </button>
        )}
      </div>
    </section>
  )
}
