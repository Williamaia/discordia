const STORAGE_KEY = 'discordia.credentials'

export interface SavedCredentials {
  name: string
  token: string
  remember: boolean
}

/**
 * Reach for storage through `window`: Node exposes an experimental global
 * `localStorage` that is undefined unless started with a storage file, which
 * shadows the real one. Access can also throw where storage is blocked.
 */
function storage(): Storage | null {
  try {
    return window.localStorage ?? null
  } catch {
    return null
  }
}

export function loadCredentials(): SavedCredentials | null {
  try {
    const raw = storage()?.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<SavedCredentials>
    if (!parsed.name || !parsed.token) return null
    return {
      name: String(parsed.name),
      token: String(parsed.token),
      remember: parsed.remember !== false,
    }
  } catch {
    return null
  }
}

export function saveCredentials(name: string, token: string): void {
  try {
    storage()?.setItem(
      STORAGE_KEY,
      JSON.stringify({ name, token, remember: true } satisfies SavedCredentials),
    )
  } catch {
    // Remembering credentials is a convenience; never block joining the room.
  }
}

export function clearCredentials(): void {
  try {
    storage()?.removeItem(STORAGE_KEY)
  } catch {
    // ignore
  }
}
