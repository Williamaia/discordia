import { useCallback, useEffect, useRef, type ReactNode, type RefObject } from 'react'
import { IconScreen } from '../Icons'
import { FULLSCREEN_FAILED_MESSAGE, toggleElementFullscreen } from '../../userFacingErrors'

interface StreamPreviewProps {
  stream: MediaStream | null
  sharerName: string | null
  isLocal: boolean
  stageRef?: RefObject<HTMLElement | null>
  onFullscreenError?: (message: string) => void
  children?: ReactNode
}

export function StreamPreview({
  stream,
  sharerName,
  isLocal,
  stageRef: externalRef,
  onFullscreenError,
  children,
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

  function reveal() {
    stageRef.current?.classList.add('is-revealed')
  }

  function conceal(event: { currentTarget: HTMLElement; relatedTarget: EventTarget | null }) {
    const next = event.relatedTarget
    if (next instanceof Node && event.currentTarget.contains(next)) return
    event.currentTarget.classList.remove('is-revealed')
  }

  return (
    <section
      ref={stageRef}
      className="stage-card"
      data-testid="screen-stage"
      onMouseEnter={reveal}
      onMouseLeave={(event) => conceal(event)}
      onFocusCapture={reveal}
      onBlurCapture={(event) => conceal(event)}
      onPointerDown={(event) => {
        if (event.pointerType === 'touch') reveal()
      }}
    >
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
            <p className="stage-empty-hint">Passe o mouse para iniciar</p>
          </div>
        )}
      </div>
      {children}
    </section>
  )
}
