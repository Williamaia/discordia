import type { ScreenQualityPreset } from './screenQuality'

/** Chromium DisplayMediaStreamOptions extensions (not yet in all TS libs). */
export type GameDisplayMediaOptions = DisplayMediaStreamOptions & {
  preferCurrentTab?: boolean
  selfBrowserSurface?: 'include' | 'exclude'
  surfaceSwitching?: 'include' | 'exclude'
  /** Prefer apps/windows over full-monitor capture in the picker. */
  monitorTypeSurfaces?: 'include' | 'exclude'
  systemAudio?: 'include' | 'exclude'
  controller?: CaptureController
}

/** Chromium/Electron audio constraints for display capture. */
type DisplayAudioConstraints = MediaTrackConstraints & {
  suppressLocalAudioPlayback?: boolean
  restrictOwnAudio?: boolean
}

declare global {
  interface CaptureController {
    setFocusBehavior?(behavior: 'focus-captured-surface' | 'no-focus-change'): void
  }
  // eslint-disable-next-line no-var
  var CaptureController: {
    prototype: CaptureController
    new (): CaptureController
  }
}

export function logCapture(message: string, detail?: unknown): void {
  if (detail !== undefined) {
    console.info(`[CAPTURE] ${message}`, detail)
  } else {
    console.info(`[CAPTURE] ${message}`)
  }
}

export function logCaptureError(message: string, detail?: unknown): void {
  if (detail !== undefined) {
    console.error(`[CAPTURE_ERROR] ${message}`, detail)
  } else {
    console.error(`[CAPTURE_ERROR] ${message}`)
  }
}

export function logWebrtc(message: string, detail?: unknown): void {
  if (detail !== undefined) {
    console.info(`[WEBRTC] ${message}`, detail)
  } else {
    console.info(`[WEBRTC] ${message}`)
  }
}

/**
 * Constraints tuned for game/app window capture (not whole-desktop workaround).
 * Do NOT force width/height — Chromium crop-and-scales to the ideal size and that
 * looks like zoom (especially with Windows DPI). Capture native pixels; quality is
 * enforced later via RTCRtpSender scaleResolutionDownBy / maxBitrate.
 */
export function gameDisplayMediaConstraints(
  preset: ScreenQualityPreset,
  controller?: CaptureController | null,
): GameDisplayMediaOptions {
  const video: MediaTrackConstraints & { displaySurface?: string; resizeMode?: string } = {
    frameRate: { ideal: preset.frameRate },
    // Hint: prefer a specific window/application over a monitor.
    displaySurface: 'window',
    // Keep full window contents; never crop to a target resolution.
    resizeMode: 'none',
  }

  const audio: DisplayAudioConstraints = {
    echoCancellation: false,
    noiseSuppression: false,
    autoGainControl: false,
    suppressLocalAudioPlayback: true,
    // Asks the browser to keep our own playback (the call audio) out of the
    // system mix. Measured on Electron 43 it changes nothing, which is why the
    // desktop instead captures the game process' audio; in a plain browser it
    // is the only defence against sending everyone's voice back to them.
    restrictOwnAudio: true,
  }

  const options: GameDisplayMediaOptions = {
    video,
    audio,
    preferCurrentTab: false,
    selfBrowserSurface: 'exclude',
    surfaceSwitching: 'include',
    // Windows/app tab is preferred via displaySurface, but screens must stay available:
    // an exclusive-fullscreen game minimizes on Alt+Tab and Chromium drops minimized
    // windows from the picker, which would otherwise leave nothing to select.
    monitorTypeSurfaces: 'include',
    systemAudio: 'include',
  }

  if (controller) {
    options.controller = controller
  }

  return options
}

/** Fallback when the browser rejects monitorTypeSurfaces / audio extras. */
export function gameDisplayMediaConstraintsFallback(
  preset: ScreenQualityPreset,
  controller?: CaptureController | null,
): GameDisplayMediaOptions {
  const options: GameDisplayMediaOptions = {
    video: {
      frameRate: { ideal: preset.frameRate },
      displaySurface: 'window',
      resizeMode: 'none',
    } as MediaTrackConstraints,
    audio: false,
  }
  if (controller) {
    options.controller = controller
  }
  return options
}

/** How much the encoder should downscale native capture to the quality preset. */
export function scaleResolutionDownBy(
  track: MediaStreamTrack,
  preset: ScreenQualityPreset,
): number {
  const { width, height } = track.getSettings()
  if (!width || !height) return 1
  const byW = width / preset.width
  const byH = height / preset.height
  // Only downscale when capture is larger than the chosen quality.
  return Math.max(1, Math.max(byW, byH))
}

export function createCaptureController(): CaptureController | null {
  try {
    if (typeof CaptureController === 'undefined') return null
    const controller = new CaptureController()
    // Keep focus on the game when the user picks a window.
    controller.setFocusBehavior?.('no-focus-change')
    return controller
  } catch {
    return null
  }
}

/**
 * Opens the display picker. Each getDisplayMedia call gets a fresh CaptureController:
 * Chromium rejects reusing the same controller across two invocations.
 */
export async function acquireGameDisplayMedia(
  preset: ScreenQualityPreset,
): Promise<MediaStream> {
  const firstController = createCaptureController()
  logCapture('captura iniciada — abrindo seletor de aplicativo/janela', {
    mode: 'getDisplayMedia+window-prefer',
    quality: `${preset.width}x${preset.height}@${preset.frameRate}`,
    hasCaptureController: Boolean(firstController),
  })

  try {
    return await navigator.mediaDevices.getDisplayMedia(
      gameDisplayMediaConstraints(preset, firstController),
    )
  } catch (e) {
    if (e instanceof DOMException && e.name === 'NotAllowedError') {
      logCaptureError('usuário cancelou ou navegador bloqueou o seletor', e)
      throw e
    }
    logCaptureError('constraints avançadas rejeitadas — tentando fallback janela/vídeo', e)
    const fallbackController = createCaptureController()
    try {
      return await navigator.mediaDevices.getDisplayMedia(
        gameDisplayMediaConstraintsFallback(preset, fallbackController),
      )
    } catch (e2) {
      if (e2 instanceof DOMException && e2.name === 'NotAllowedError') {
        throw e2
      }
      logCaptureError('falha ao obter DisplayMedia', e2)
      throw e2
    }
  }
}

export function describeCaptureTrack(track: MediaStreamTrack): Record<string, unknown> {
  const settings = track.getSettings() as MediaTrackSettings & {
    displaySurface?: string
    cursor?: string
  }
  return {
    trackId: track.id,
    label: track.label || '(sem nome)',
    readyState: track.readyState,
    muted: track.muted,
    enabled: track.enabled,
    displaySurface: settings.displaySurface ?? 'unknown',
    width: settings.width,
    height: settings.height,
    frameRate: settings.frameRate,
    deviceId: settings.deviceId,
    cursor: settings.cursor,
  }
}

/**
 * On the desktop this track carries only the shared game's audio ("Áudio do
 * jogo"), captured from that process alone. A label of "System audio" means the
 * whole system mix came through and viewers will hear themselves.
 */
export function describeCaptureAudioTrack(track: MediaStreamTrack): Record<string, unknown> {
  return {
    label: track.label || '(sem nome)',
    isolatedFromCallAudio: track.label === 'Áudio do jogo',
  }
}

export type CaptureWatchdogCallbacks = {
  onFrame?: (info: { width: number; height: number; framesInWindow: number }) => void
  onFreeze: (idleMs: number) => void
  onError: (message: string, detail?: unknown) => void
}

/**
 * Monitors whether the capture track is still producing frames.
 * Detects freezes common when a game switches into exclusive fullscreen.
 */
export function startCaptureWatchdog(
  stream: MediaStream,
  callbacks: CaptureWatchdogCallbacks,
  options?: { freezeMs?: number; logEveryMs?: number },
): () => void {
  const freezeMs = options?.freezeMs ?? 2_500
  const logEveryMs = options?.logEveryMs ?? 5_000
  const videoTrack = stream.getVideoTracks()[0]
  if (!videoTrack) {
    callbacks.onError('Watchdog sem faixa de vídeo')
    return () => {}
  }

  const video = document.createElement('video')
  video.muted = true
  video.playsInline = true
  video.setAttribute('playsinline', 'true')
  video.style.cssText =
    'position:fixed;width:1px;height:1px;opacity:0;pointer-events:none;left:-9999px'
  video.srcObject = stream
  document.body.appendChild(video)

  let stopped = false
  let lastFrameAt = performance.now()
  let framesInWindow = 0
  let lastLogAt = performance.now()
  let freezeNotified = false
  let rafHandle: number | null = null
  let pollId: number | null = null
  let rvfcHandle: number | null = null

  const markFrame = () => {
    if (stopped) return
    lastFrameAt = performance.now()
    framesInWindow += 1
    freezeNotified = false

    const now = lastFrameAt
    if (now - lastLogAt >= logEveryMs) {
      const settings = videoTrack.getSettings()
      callbacks.onFrame?.({
        width: settings.width ?? video.videoWidth,
        height: settings.height ?? video.videoHeight,
        framesInWindow,
      })
      framesInWindow = 0
      lastLogAt = now
    }
  }

  const useRvfc = typeof video.requestVideoFrameCallback === 'function'

  const loopRvfc = () => {
    if (stopped) return
    rvfcHandle = video.requestVideoFrameCallback(() => {
      markFrame()
      loopRvfc()
    })
  }

  const loopRaf = () => {
    if (stopped) return
    // Fallback: timeupdate / currentTime change is unreliable; poll videoWidth + muted.
    if (!videoTrack.muted && video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
      markFrame()
    }
    rafHandle = window.requestAnimationFrame(loopRaf)
  }

  void video.play().catch((e) => {
    callbacks.onError('Falha ao iniciar vídeo do watchdog', e)
  })

  if (useRvfc) {
    loopRvfc()
  } else {
    loopRaf()
  }

  pollId = window.setInterval(() => {
    if (stopped) return
    if (videoTrack.readyState === 'ended') {
      callbacks.onError('Faixa de captura encerrada')
      return
    }
    const idle = performance.now() - lastFrameAt
    if (idle >= freezeMs && !freezeNotified) {
      freezeNotified = true
      callbacks.onFreeze(idle)
    }
  }, 500)

  return () => {
    stopped = true
    if (pollId != null) window.clearInterval(pollId)
    if (rafHandle != null) window.cancelAnimationFrame(rafHandle)
    if (rvfcHandle != null && typeof video.cancelVideoFrameCallback === 'function') {
      try {
        video.cancelVideoFrameCallback(rvfcHandle)
      } catch {
        // ignore
      }
    }
    video.srcObject = null
    video.remove()
  }
}
