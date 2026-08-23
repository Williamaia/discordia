/**
 * Prefer strongest browser noise controls available (Chrome voiceIsolation, etc.).
 * Falls back gracefully when a constraint is unsupported.
 */
export async function getProcessedMicrophoneStream(): Promise<MediaStream> {
  const attempts: MediaStreamConstraints[] = [
    {
      audio: {
        channelCount: 1,
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
        // Chrome 120+ — isolates voice from background noise when supported
        // @ts-expect-error voiceIsolation is not in all TS DOM libs yet
        voiceIsolation: true,
      },
      video: false,
    },
    {
      audio: {
        channelCount: { ideal: 1 },
        echoCancellation: { ideal: true },
        noiseSuppression: { ideal: true },
        autoGainControl: { ideal: true },
      },
      video: false,
    },
    {
      audio: true,
      video: false,
    },
  ]

  let lastError: unknown
  for (const constraints of attempts) {
    try {
      const stream = await navigator.mediaDevices.getUserMedia(constraints)
      await hardenAudioTrack(stream)
      return stream
    } catch (e) {
      lastError = e
    }
  }
  throw lastError instanceof Error ? lastError : new Error('Não foi possível acessar o microfone.')
}

async function hardenAudioTrack(stream: MediaStream): Promise<void> {
  const track = stream.getAudioTracks()[0]
  if (!track) return

  try {
    await track.applyConstraints({
      echoCancellation: true,
      noiseSuppression: true,
      autoGainControl: true,
      // @ts-expect-error voiceIsolation optional
      voiceIsolation: true,
    })
  } catch {
    try {
      await track.applyConstraints({
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
      })
    } catch {
      // Best-effort only
    }
  }
}
