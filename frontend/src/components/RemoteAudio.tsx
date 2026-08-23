import { useEffect, useRef } from 'react'

interface RemoteAudioProps {
  stream: MediaStream
}

/** Hidden audio element that plays a remote peer's media. */
export function RemoteAudio({ stream }: RemoteAudioProps) {
  const ref = useRef<HTMLAudioElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    el.srcObject = stream
    void el.play().catch(() => {
      // Autoplay may require a prior user gesture; join already provides one.
    })
  }, [stream])

  return <audio ref={ref} autoPlay playsInline />
}
