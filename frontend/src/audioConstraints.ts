export interface AudioInputDevice {
  deviceId: string
  label: string
}

const USB_VID_PID_SUFFIX = /\s*\([0-9a-fA-F]{4}:[0-9a-fA-F]{4}\)\s*$/

/** Drops trailing USB VID:PID suffixes the OS appends to device names. */
export function sanitizeAudioInputLabel(label: string): string {
  return label.replace(USB_VID_PID_SUFFIX, '').trim()
}

/**
 * Available microphones. Labels are only populated after mic permission is granted,
 * so callers should refresh this list once a stream has been acquired.
 */
export async function listAudioInputs(): Promise<AudioInputDevice[]> {
  if (!navigator.mediaDevices?.enumerateDevices) return []
  try {
    const devices = await navigator.mediaDevices.enumerateDevices()
    return devices
      .filter((d) => d.kind === 'audioinput')
      .map((d, index) => ({
        deviceId: d.deviceId,
        label: sanitizeAudioInputLabel(d.label) || `Entrada ${index + 1}`,
      }))
  } catch {
    return []
  }
}

/**
 * Prefer strongest browser noise controls available (Chrome voiceIsolation, etc.).
 * Falls back gracefully when a constraint is unsupported.
 * When deviceId is given, that input is required; callers handle the failure.
 */
export async function getProcessedMicrophoneStream(deviceId?: string | null): Promise<MediaStream> {
  const device = deviceId ? { deviceId: { exact: deviceId } } : {}

  const attempts: MediaStreamConstraints[] = [
    {
      audio: {
        ...device,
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
        ...device,
        channelCount: { ideal: 1 },
        echoCancellation: { ideal: true },
        noiseSuppression: { ideal: true },
        autoGainControl: { ideal: true },
      },
      video: false,
    },
    {
      audio: deviceId ? { ...device } : true,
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
