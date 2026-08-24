export interface DesktopCaptureSource {
  id: string
  name: string
  isScreen: boolean
  thumbnail: string | null
}

export interface DetectedGame {
  id: string
  name: string
}

interface DesktopBridge {
  isDesktop: true
  platform: string
  versions: { electron: string; chrome: string }
  listSources: () => Promise<DesktopCaptureSource[]>
  selectSource: (sourceId: string) => Promise<boolean>
  clearSource: () => Promise<boolean>
  fallbackToScreen: () => Promise<boolean>
  onGameDetected: (callback: (game: DetectedGame) => void) => () => void
}

declare global {
  interface Window {
    discordiaDesktop?: DesktopBridge
  }
}

/** Present only inside the Electron shell; undefined in a normal browser tab. */
export function getDesktop(): DesktopBridge | null {
  return typeof window !== 'undefined' && window.discordiaDesktop?.isDesktop
    ? window.discordiaDesktop
    : null
}

export function isDesktopApp(): boolean {
  return getDesktop() !== null
}
