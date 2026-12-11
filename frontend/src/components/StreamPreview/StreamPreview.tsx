import { useCallback, useEffect, useRef, type RefObject } from 'react'
import { IconScreen } from '../Icons'
import { FULLSCREEN_FAILED_MESSAGE, toggleElementFullscreen } from '../../userFacingErrors'

interface StreamPreviewProps {
  stream: MediaStream | null
  sharerName: string | null
  isLocal: boolean
  stageRef?: RefObject<HTMLElement | null>
  onFullscreenError?: (message: string) => void
}

export function StreamPreview({
  stream,
  sharerName,
  isLocal,
  stageRef: externalRef,
  onFullscreenError,
}: StreamPreviewProps) {
  const internalRef = useRef<HTMLElement>(null)
  const stageRef = externalRef ?? internalRef
  const videoRef = useRef<HTMLVideoElement>(null)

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
            data-testid="screen-video"
            onDoubleClick={() => void toggleFullscreen()}
          />
        ) : (
          <div className="stage-empty" data-testid="stage-idle">
            <IconScreen size={36} />
            <p className="stage-empty-title">Pronto para transmitir</p>
            <p className="stage-empty-hint">Use Iniciar na barra abaixo</p>
          </div>
        )}
      </div>
    </section>
  )
}
