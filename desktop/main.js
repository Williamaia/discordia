const path = require('node:path')
const os = require('node:os')
const {
  app,
  BrowserWindow,
  Menu,
  desktopCapturer,
  ipcMain,
  session,
  shell,
} = require('electron')

/**
 * Desktop shell for Discórdia.
 *
 * Why it exists: inside Electron we own the capture pipeline. That gives us our
 * own game picker, system audio loopback, automatic re-acquisition of a source
 * (no re-picking when a game changes resolution/fullscreen) and detection of
 * newly launched games — none of which a plain browser tab can do.
 *
 * Known limit: exclusive fullscreen. Windows Graphics Capture is bound to the
 * DWM composition pipeline, so a game that bypasses it (true FSE) has no
 * composed surface to capture. Discord only solves this by injecting a signed
 * DLL into the game. Our fallback is capturing the screen the game lives on.
 */

const DEFAULT_URL = 'https://discordia-discordia.stkhc9.easypanel.host'
const appUrl = process.env.DISCORDIA_URL || DEFAULT_URL

/** Windows that are never offered as a "game just opened" suggestion. */
const IGNORED_WINDOW_PATTERNS = [
  /discordia/i,
  /discord/i,
  /program manager/i,
  /windows input experience/i,
  /search/i,
  /^settings$/i,
  /^configuracoes$/i,
  /task manager/i,
  /gerenciador de tarefas/i,
  /cursor/i,
  /visual studio code/i,
  /google chrome/i,
  /microsoft edge/i,
  /mozilla firefox/i,
  /brave/i,
  /opera/i,
  /explorer/i,
  /nvidia/i,
  /steam/i,
  /epic games/i,
  /spotify/i,
  /whatsapp/i,
  /telegram/i,
  /powershell/i,
  /terminal/i,
  /prompt de comando/i,
  /command prompt/i,
  /notepad/i,
  /bloco de notas/i,
  /calculator/i,
  /calculadora/i,
  /seguranca do windows/i,
  /windows security/i,
  /defender/i,
  /firewall/i,
  /controle de conta de usuario/i,
  /user account control/i,
  /^microsoft/i,
  /painel de controle/i,
  /control panel/i,
]

const GAME_SCAN_INTERVAL_MS = 5_000

/** Source the renderer asked us to capture; reused on every re-acquisition. */
let preferredSourceId = null
/** When true, the next request falls back to a full screen (exclusive fullscreen). */
let preferScreenFallback = false

let mainWindow = null
let knownWindowIds = null
let gameScanTimer = null

function log(scope, message, detail) {
  if (detail !== undefined) {
    console.log(`[${scope}] ${message}`, detail)
  } else {
    console.log(`[${scope}] ${message}`)
  }
}

/** Strip accents so "Discórdia" matches /discordia/ in the ignore list. */
function normalizeWindowName(name) {
  return name.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
}

function isIgnoredWindow(name) {
  if (!name || name.trim().length === 0) return true
  const normalized = normalizeWindowName(name)
  return IGNORED_WINDOW_PATTERNS.some((pattern) => pattern.test(normalized))
}

async function listSources({ withThumbnails }) {
  const sources = await desktopCapturer.getSources({
    types: ['window', 'screen'],
    thumbnailSize: withThumbnails ? { width: 320, height: 180 } : { width: 0, height: 0 },
    fetchWindowIcons: false,
  })

  return sources.filter((source) => !/^discordia$/i.test(normalizeWindowName(source.name)))
}

function serializeSource(source) {
  const thumbnail = source.thumbnail?.isEmpty() ? null : source.thumbnail?.toDataURL()
  return {
    id: source.id,
    name: source.name,
    isScreen: source.id.startsWith('screen:'),
    thumbnail: thumbnail ?? null,
  }
}

function registerCaptureIpc() {
  ipcMain.handle('capture:list', async () => {
    const sources = await listSources({ withThumbnails: true })
    log('CAPTURE', 'lista de fontes enviada', { count: sources.length })
    return sources.map(serializeSource)
  })

  ipcMain.handle('capture:select', (_event, sourceId) => {
    preferredSourceId = typeof sourceId === 'string' ? sourceId : null
    preferScreenFallback = false
    log('CAPTURE', 'fonte selecionada', { sourceId: preferredSourceId })
    return true
  })

  ipcMain.handle('capture:clear', () => {
    preferredSourceId = null
    preferScreenFallback = false
    log('CAPTURE', 'fonte limpa')
    return true
  })

  // Renderer detected a frozen/dead window capture (typical of exclusive fullscreen).
  ipcMain.handle('capture:fallback-to-screen', () => {
    preferScreenFallback = true
    log('CAPTURE', 'fallback para tela solicitado (provável fullscreen exclusivo)')
    return true
  })
}

/**
 * Native menu used when the page never told us what to capture — e.g. an older
 * frontend without our picker. Never capture a screen silently: the user must pick.
 */
async function pickSourceFromMenu(sources) {
  if (!mainWindow || mainWindow.isDestroyed() || sources.length === 0) return null

  return new Promise((resolve) => {
    let settled = false
    const finish = (source) => {
      if (settled) return
      settled = true
      resolve(source ?? null)
    }

    const menu = Menu.buildFromTemplate(
      sources.map((source) => ({
        label: `${source.id.startsWith('screen:') ? 'Tela: ' : ''}${source.name}`.slice(0, 90),
        click: () => finish(source),
      })),
    )

    menu.popup({ window: mainWindow, callback: () => finish(null) })
  })
}

async function resolveRequestedSource() {
  const sources = await listSources({ withThumbnails: false })

  if (preferScreenFallback) {
    const screen = sources.find((source) => source.id.startsWith('screen:'))
    if (screen) return { source: screen, mode: 'screen-fallback' }
  }

  if (preferredSourceId) {
    const exact = sources.find((source) => source.id === preferredSourceId)
    if (exact) return { source: exact, mode: 'window' }

    log('CAPTURE_ERROR', 'fonte selecionada não existe mais')
    // The picked window died (game closed / exclusive fullscreen): use its screen.
    const screen = sources.find((source) => source.id.startsWith('screen:'))
    if (screen) return { source: screen, mode: 'screen-fallback' }
    return null
  }

  const chosen = await pickSourceFromMenu(sources)
  if (!chosen) return null
  preferredSourceId = chosen.id
  return { source: chosen, mode: 'menu' }
}

function registerCaptureHandler(targetSession) {
  targetSession.setDisplayMediaRequestHandler((_request, callback) => {
    resolveRequestedSource()
      .then((resolved) => {
        if (!resolved) {
          log('CAPTURE_ERROR', 'nenhuma fonte disponível')
          callback({})
          return
        }
        log('CAPTURE', 'captura concedida', {
          mode: resolved.mode,
          name: resolved.source.name,
        })
        // 'loopback' is downgraded to 'loopbackWithoutChrome' by Electron because
        // the page asks for restrictOwnAudio, which keeps the call audio we play
        // out of the mix. Without it everyone hears their own voice echoed back.
        callback({ video: resolved.source, audio: 'loopback' })
      })
      .catch((error) => {
        log('CAPTURE_ERROR', 'falha ao resolver fonte', error?.message ?? error)
        callback({})
      })
  })
}

/** Notify the renderer when a window that looks like a game shows up. */
function startGameDetection(window) {
  const scan = async () => {
    try {
      const sources = await desktopCapturer.getSources({
        types: ['window'],
        thumbnailSize: { width: 0, height: 0 },
      })

      const current = new Map(sources.map((source) => [source.id, source.name]))

      // First pass only builds the baseline, so we don't suggest everything at startup.
      if (knownWindowIds === null) {
        knownWindowIds = new Set(current.keys())
        return
      }

      for (const [id, name] of current) {
        if (knownWindowIds.has(id) || isIgnoredWindow(name)) continue
        log('DETECT', 'nova janela detectada', { name })
        if (!window.isDestroyed()) {
          window.webContents.send('game:detected', { id, name })
        }
      }

      knownWindowIds = new Set(current.keys())
    } catch (error) {
      log('CAPTURE_ERROR', 'falha ao varrer janelas', error?.message ?? error)
    }
  }

  void scan()
  gameScanTimer = setInterval(() => void scan(), GAME_SCAN_INTERVAL_MS)
}

function allowMediaPermissions(targetSession) {
  const allowed = new Set(['media', 'display-capture', 'audioCapture', 'fullscreen'])

  targetSession.setPermissionRequestHandler((_contents, permission, callback) => {
    callback(allowed.has(permission))
  })
  targetSession.setPermissionCheckHandler((_contents, permission) => allowed.has(permission))
}

function createWindow() {
  const window = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1024,
    minHeight: 640,
    backgroundColor: '#0b0c10',
    autoHideMenuBar: true,
    title: 'Discórdia',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  })

  Menu.setApplicationMenu(null)

  window.webContents.setWindowOpenHandler(({ url }) => {
    void shell.openExternal(url)
    return { action: 'deny' }
  })

  window.webContents.on('will-navigate', (event, url) => {
    if (!url.startsWith(appUrl)) {
      event.preventDefault()
      void shell.openExternal(url)
    }
  })

  log('DESKTOP', 'carregando aplicação', {
    url: appUrl,
    windowsBuild: os.release(),
  })
  void window.loadURL(appUrl)

  return window
}

app.whenReady().then(() => {
  const targetSession = session.defaultSession
  allowMediaPermissions(targetSession)
  registerCaptureIpc()
  registerCaptureHandler(targetSession)

  mainWindow = createWindow()
  startGameDetection(mainWindow)

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      mainWindow = createWindow()
    }
  })
})

app.on('window-all-closed', () => {
  if (gameScanTimer) clearInterval(gameScanTimer)
  if (process.platform !== 'darwin') app.quit()
})
