import { useEffect, useRef } from 'react'

interface RemoteAudioProps {
  stream: MediaStream
  muted?: boolean
  volume?: number
}

/** Hidden audio element that plays a remote peer's media. */
export function RemoteAudio({ stream, muted = false, volume = 1 }: RemoteAudioProps) {
  const ref = useRef<HTMLAudioElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    el.srcObject = stream
    void el.play().catch(() => {
      // Autoplay may require a prior user gesture; join already provides one.
    })
  }, [stream])

  useEffect(() => {
    const el = ref.current
    if (!el) return
    el.muted = muted
    el.volume = Math.min(1, Math.max(0, volume))
  }, [muted, volume])

  return <audio ref={ref} autoPlay playsInline muted={muted} />
}
