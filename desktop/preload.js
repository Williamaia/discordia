const { contextBridge, ipcRenderer } = require('electron')

// Narrow, explicit surface: only what the web app needs for game capture.
contextBridge.exposeInMainWorld('discordiaDesktop', {
  isDesktop: true,
  platform: process.platform,
  versions: {
    electron: process.versions.electron,
    chrome: process.versions.chrome,
  },

  /** Windows/screens available to share, with preview thumbnails. */
  listSources: () => ipcRenderer.invoke('capture:list'),

  /** Remember which source getDisplayMedia should return, now and on retries. */
  selectSource: (sourceId) => ipcRenderer.invoke('capture:select', sourceId),

  clearSource: () => ipcRenderer.invoke('capture:clear'),

  /** Last resort when a window capture stops producing frames. */
  fallbackToScreen: () => ipcRenderer.invoke('capture:fallback-to-screen'),

  /** Fires when a newly opened window looks like a game. */
  onGameDetected: (callback) => {
    const listener = (_event, game) => callback(game)
    ipcRenderer.on('game:detected', listener)
    return () => ipcRenderer.removeListener('game:detected', listener)
  },
})
