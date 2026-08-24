export type ScreenQualityId = '720p' | '1080p' | '1440p' | '4k'

export interface ScreenQualityPreset {
  id: ScreenQualityId
  label: string
  width: number
  height: number
  frameRate: number
  /** Target max bitrate for the outgoing RTP encoder (bits/sec). */
  maxBitrate: number
}

export const SCREEN_QUALITY_PRESETS: ScreenQualityPreset[] = [
  { id: '720p', label: '720p', width: 1280, height: 720, frameRate: 30, maxBitrate: 2_500_000 },
  { id: '1080p', label: '1080p', width: 1920, height: 1080, frameRate: 30, maxBitrate: 5_000_000 },
  { id: '1440p', label: '1440p', width: 2560, height: 1440, frameRate: 30, maxBitrate: 8_000_000 },
  { id: '4k', label: '4K', width: 3840, height: 2160, frameRate: 30, maxBitrate: 15_000_000 },
]

export const DEFAULT_SCREEN_QUALITY: ScreenQualityId = '1080p'

export function getScreenQuality(id: ScreenQualityId): ScreenQualityPreset {
  return SCREEN_QUALITY_PRESETS.find((p) => p.id === id) ?? SCREEN_QUALITY_PRESETS[1]
}

export function displayMediaConstraints(preset: ScreenQualityPreset): DisplayMediaStreamOptions {
  // Prefer window/app capture for games. See screenCapture.ts for Chromium options.
  return {
    video: {
      // Prefer ideal only — hard max can make some browsers produce a black track.
      width: { ideal: preset.width },
      height: { ideal: preset.height },
      frameRate: { ideal: preset.frameRate },
      // @ts-expect-error displaySurface is a DisplayMedia constraint hint
      displaySurface: 'window',
    },
    // Optional tab/system audio (Chrome shows a checkbox). Receiver has a separate volume slider.
    audio: {
      echoCancellation: false,
      noiseSuppression: false,
      autoGainControl: false,
      // @ts-expect-error suppressLocalAudioPlayback is Chromium-specific
      suppressLocalAudioPlayback: true,
    },
  }
}
