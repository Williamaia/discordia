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
  { id: '720p', label: '720p', width: 1280, height: 720, frameRate: 30, maxBitrate: 1_800_000 },
  { id: '1080p', label: '1080p', width: 1920, height: 1080, frameRate: 30, maxBitrate: 3_500_000 },
  { id: '1440p', label: '1440p', width: 2560, height: 1440, frameRate: 30, maxBitrate: 5_000_000 },
  { id: '4k', label: '4K', width: 3840, height: 2160, frameRate: 30, maxBitrate: 8_000_000 },
]

/**
 * Ceiling for all screen-share uploads combined. The room is a mesh: each
 * viewer gets its own encoder, so a 1080p@5 Mbps copy per person will stall
 * the game. This budget is split across whoever is watching.
 */
export const SCREEN_SHARE_UPLOAD_BUDGET_BPS = 8_000_000
export const SCREEN_SHARE_MIN_BITRATE_BPS = 250_000
/** Join cap shown in the UI and enforced by the server. */
export const ROOM_MAX_USERS = 15
/**
 * Encode as if twice that many people were watching. A 15-person room then
 * has the CPU/upload headroom of a 30-person mesh, so a 5-person test does
 * not sit on the limit.
 */
export const SCREEN_SHARE_CAPACITY_VIEWERS = 30

export const DEFAULT_SCREEN_QUALITY: ScreenQualityId = '1080p'

export function getScreenQuality(id: ScreenQualityId): ScreenQualityPreset {
  return SCREEN_QUALITY_PRESETS.find((p) => p.id === id) ?? SCREEN_QUALITY_PRESETS[1]
}

export interface ScreenShareSendParams {
  maxBitrate: number
  maxFramerate: number
  scaleResolutionDownBy: number
}

/**
 * Per-viewer encoder settings. Resolution/fps are chosen for 2× the current
 * audience (15-person cap → 30-person headroom). Bitrate is still split by
 * the real viewer count so a small call is not starved.
 */
export function screenShareSendParams(
  capture: { width?: number; height?: number },
  preset: ScreenQualityPreset,
  viewerCount: number,
): ScreenShareSendParams {
  const actual = Math.min(SCREEN_SHARE_CAPACITY_VIEWERS, Math.max(1, viewerCount))
  const planned = Math.min(
    SCREEN_SHARE_CAPACITY_VIEWERS,
    actual * Math.round(SCREEN_SHARE_CAPACITY_VIEWERS / ROOM_MAX_USERS),
  )
  const { width: targetWidth, height: targetHeight, frameRate: maxFramerate } = targetForViewers(
    preset,
    planned,
  )

  const width = capture.width ?? targetWidth
  const height = capture.height ?? targetHeight
  const scale = Math.max(1, Math.max(width / targetWidth, height / targetHeight))
  const minBitrate =
    planned >= 15 ? SCREEN_SHARE_MIN_BITRATE_BPS : planned >= 8 ? 400_000 : 800_000
  const maxBitrate = Math.max(
    minBitrate,
    Math.min(preset.maxBitrate, Math.floor(SCREEN_SHARE_UPLOAD_BUDGET_BPS / actual)),
  )

  return { maxBitrate, maxFramerate, scaleResolutionDownBy: scale }
}

function targetForViewers(
  preset: ScreenQualityPreset,
  viewers: number,
): { width: number; height: number; frameRate: number } {
  if (viewers <= 1) {
    return { width: preset.width, height: preset.height, frameRate: preset.frameRate }
  }
  if (viewers <= 3) {
    return {
      width: preset.width,
      height: preset.height,
      frameRate: Math.min(24, preset.frameRate),
    }
  }
  if (viewers <= 7) {
    return {
      width: Math.min(preset.width, 1280),
      height: Math.min(preset.height, 720),
      frameRate: 24,
    }
  }
  if (viewers <= 14) {
    return {
      width: Math.min(preset.width, 854),
      height: Math.min(preset.height, 480),
      frameRate: 20,
    }
  }
  return {
    width: Math.min(preset.width, 640),
    height: Math.min(preset.height, 360),
    frameRate: 15,
  }
}

export function displayMediaConstraints(preset: ScreenQualityPreset): DisplayMediaStreamOptions {
  // Prefer window/app capture for games. See screenCapture.ts for Chromium options.
  // No width/height: forcing them crops the window and looks like zoom.
  return {
    video: {
      frameRate: { ideal: preset.frameRate },
      displaySurface: 'window',
      // @ts-expect-error resizeMode avoids crop-and-scale on display tracks
      resizeMode: 'none',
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
