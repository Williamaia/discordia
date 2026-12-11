export const THEME_STORAGE_KEY = 'vybe.theme'

export type ThemeId =
  | 'violet-green'
  | 'blue-ice'
  | 'black-red'
  | 'pink-yellow'
  | 'green-black'

export const DEFAULT_THEME: ThemeId = 'violet-green'

export const THEMES: {
  id: ThemeId
  label: string
  accent: string
  accent2: string
}[] = [
  { id: 'violet-green', label: 'Roxo e verde', accent: '#8500ff', accent2: '#b8ff00' },
  { id: 'blue-ice', label: 'Azul e gelo', accent: '#2f6bff', accent2: '#d7f3ff' },
  { id: 'black-red', label: 'Preto e vermelho', accent: '#141414', accent2: '#f52d58' },
  { id: 'pink-yellow', label: 'Rosa e amarelo', accent: '#ff4f9a', accent2: '#ffe14a' },
  { id: 'green-black', label: 'Verde e preto', accent: '#1ed760', accent2: '#080610' },
]

function storage(): Storage | null {
  try {
    return window.localStorage ?? null
  } catch {
    return null
  }
}

export function isThemeId(value: string | null | undefined): value is ThemeId {
  return THEMES.some((theme) => theme.id === value)
}

export function loadTheme(): ThemeId {
  try {
    const raw = storage()?.getItem(THEME_STORAGE_KEY)
    return isThemeId(raw) ? raw : DEFAULT_THEME
  } catch {
    return DEFAULT_THEME
  }
}

export function saveTheme(id: ThemeId): void {
  try {
    storage()?.setItem(THEME_STORAGE_KEY, id)
  } catch {
    // Theme is a convenience; never block joining.
  }
}

export function applyTheme(id: ThemeId): void {
  document.documentElement.dataset.theme = id
}

export function applyStoredTheme(): void {
  applyTheme(loadTheme())
}
