const STORAGE_KEY = 'discordia.credentials'

export interface SavedCredentials {
  name: string
  token: string
  remember: boolean
}

export function loadCredentials(): SavedCredentials | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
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
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({ name, token, remember: true } satisfies SavedCredentials),
  )
}

export function clearCredentials(): void {
  localStorage.removeItem(STORAGE_KEY)
}
