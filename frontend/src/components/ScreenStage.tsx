import { useCallback, useEffect, useRef, useState } from 'react'
import { IconCompress, IconExpand } from './Icons'

interface ScreenStageProps {
  stream: MediaStream | null
  sharerName: string | null
  isLocal: boolean
}

export function ScreenStage({ stream, sharerName, isLocal }: ScreenStageProps) {
  const stageRef = useRef<HTMLElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const [isFullscreen, setIsFullscreen] = useState(false)

  useEffect(() => {
    const el = videoRef.current
    if (!el) return
    el.srcObject = stream
  }, [stream])

  useEffect(() => {
    const onChange = () => {
      setIsFullscreen(document.fullscreenElement === stageRef.current)
    }
    document.addEventListener('fullscreenchange', onChange)
    return () => document.removeEventListener('fullscreenchange', onChange)
  }, [])

  const toggleFullscreen = useCallback(async () => {
    const stage = stageRef.current
    if (!stage) return
    try {
      if (document.fullscreenElement === stage) {
        await document.exitFullscreen()
      } else {
        await stage.requestFullscreen()
      }
    } catch {
      // Browser may block fullscreen without gesture / support
    }
  }, [])

  if (!stream || !sharerName) {
    return null
  }

  return (
    <section ref={stageRef} className="screen-stage" data-testid="screen-stage">
      <header className="screen-stage-header">
        <span className="live-dot" aria-hidden />
        <span className="screen-stage-title">
          {sharerName}
          {isLocal ? ' (você)' : ''} está transmitindo
        </span>
        <button
          type="button"
          className="screen-fs-btn"
          onClick={() => void toggleFullscreen()}
          data-testid="fullscreen-button"
          title={isFullscreen ? 'Sair da tela cheia' : 'Tela cheia'}
        >
          {isFullscreen ? <IconCompress /> : <IconExpand />}
          <span>{isFullscreen ? 'Sair' : 'Tela cheia'}</span>
        </button>
      </header>
      <div className="screen-video-wrap">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted={isLocal}
          className="screen-video"
          onDoubleClick={() => void toggleFullscreen()}
        />
      </div>
    </section>
  )
}
