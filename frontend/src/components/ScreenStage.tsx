import { useCallback, useEffect, useRef, useState, type RefObject } from 'react'
import type { ScreenQualityId } from '../screenQuality'
import { getScreenQuality } from '../screenQuality'
import { FULLSCREEN_FAILED_MESSAGE, toggleElementFullscreen } from '../userFacingErrors'
import { IconExpand, IconVoice } from './Icons'

interface ScreenStageProps {
  stream: MediaStream | null
  sharerName: string | null
  isLocal: boolean
  channelName: string
  screenQuality: ScreenQualityId
  isLive: boolean
  stageRef?: RefObject<HTMLElement | null>
  onFullscreenError?: (message: string) => void
}

export function ScreenStage({
  stream,
  sharerName,
  isLocal,
  channelName,
  screenQuality,
  isLive,
  stageRef: externalRef,
  onFullscreenError,
}: ScreenStageProps) {
  const internalRef = useRef<HTMLElement>(null)
  const stageRef = externalRef ?? internalRef
  const videoRef = useRef<HTMLVideoElement>(null)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [videoSize, setVideoSize] = useState<{ width: number; height: number } | null>(null)
  const quality = getScreenQuality(screenQuality)

  useEffect(() => {
    const el = videoRef.current
    if (!el) return
    if (!stream) {
      el.srcObject = null
      return
    }
    el.srcObject = stream
    // Always muted: unmuted remote video is blocked by autoplay policy → black frame.
    el.muted = true
    void el.play().catch(() => {
      // Retry once after a tick (some browsers need the element attached first).
      window.setTimeout(() => {
        void el.play().catch(() => {})
      }, 100)
    })
  }, [stream])

  // Real incoming resolution — reveals a cropped/scaled capture at a glance.
  useEffect(() => {
    const el = videoRef.current
    if (!el || !stream) {
      setVideoSize(null)
      return
    }
    const update = () => {
      if (el.videoWidth > 0) {
        setVideoSize({ width: el.videoWidth, height: el.videoHeight })
      }
    }
    update()
    el.addEventListener('loadedmetadata', update)
    el.addEventListener('resize', update)
    return () => {
      el.removeEventListener('loadedmetadata', update)
      el.removeEventListener('resize', update)
    }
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
      <header className="stage-toolbar">
        <div className="stage-title-block">
          <span className="stage-voice-icon" aria-hidden>
            <IconVoice size={18} />
          </span>
          <div>
            <h2 className="stage-title">{channelName}</h2>
            <p className="stage-subtitle">
              {hasStream ? `${label} está transmitindo` : 'Canal de voz'}
            </p>
          </div>
        </div>
        <div className="stage-badges">
          {hasStream && (
            <span
              className="quality-badge"
              data-testid="quality-badge"
              title="Resolução recebida / limite de qualidade"
            >
              {videoSize ? `${videoSize.width}×${videoSize.height}` : quality.label}{' '}
              {quality.frameRate}FPS
            </span>
          )}
          {isLive && <span className="live-badge">AO VIVO</span>}
        </div>
      </header>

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
            <img src="/logo-mark.png" alt="" className="stage-empty-logo" />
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
