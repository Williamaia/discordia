import { afterEach, describe, expect, it } from 'vitest'
import {
  DEFAULT_THEME,
  THEME_STORAGE_KEY,
  THEMES,
  applyStoredTheme,
  applyTheme,
  loadTheme,
  saveTheme,
} from './theme'

afterEach(() => {
  window.localStorage.removeItem(THEME_STORAGE_KEY)
  document.documentElement.removeAttribute('data-theme')
})

describe('theme', () => {
  it('defaults to Roxo e verde when nothing is saved', () => {
    expect(loadTheme()).toBe(DEFAULT_THEME)
    expect(THEMES.find((theme) => theme.id === DEFAULT_THEME)?.label).toBe('Roxo e verde')
  })

  it('saves and loads a chosen theme', () => {
    saveTheme('blue-ice')
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('blue-ice')
    expect(loadTheme()).toBe('blue-ice')
  })

  it('ignores an unknown stored value', () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, 'not-a-theme')
    expect(loadTheme()).toBe(DEFAULT_THEME)
  })

  it('applies data-theme on the document', () => {
    applyTheme('pink-yellow')
    expect(document.documentElement.dataset.theme).toBe('pink-yellow')
    saveTheme('green-black')
    applyStoredTheme()
    expect(document.documentElement.dataset.theme).toBe('green-black')
  })
})
