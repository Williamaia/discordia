import { useEffect, useRef } from 'react'

interface ScreenStageProps {
  stream: MediaStream | null
  sharerName: string | null
  isLocal: boolean
}

export function ScreenStage({ stream, sharerName, isLocal }: ScreenStageProps) {
  const videoRef = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const el = videoRef.current
    if (!el) return
    el.srcObject = stream
  }, [stream])

  if (!stream || !sharerName) {
    return null
  }

  return (
    <section className="screen-stage" data-testid="screen-stage">
      <header className="screen-stage-header">
        <span className="live-dot" aria-hidden />
        <span>
          {sharerName}
          {isLocal ? ' (você)' : ''} está transmitindo
        </span>
      </header>
      <video ref={videoRef} autoPlay playsInline muted={isLocal} className="screen-video" />
    </section>
  )
}
