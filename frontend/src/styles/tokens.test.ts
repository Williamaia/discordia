import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const css = readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), 'tokens.css'), 'utf8')

describe('VYBE tokens', () => {
  it('defines the brand palette as CSS custom properties', () => {
    expect(css).toContain('--vybe-black: #080610')
    expect(css).toContain('--vybe-black-2: #110b20')
    expect(css).toContain('--vybe-purple: #8500ff')
    expect(css).toContain('--vybe-neon: #b44cff')
    expect(css).toContain('--vybe-lime: #b8ff00')
    expect(css).toContain('--vybe-white: #ffffff')
    expect(css).toContain('--vybe-gray: #9994ad')
    expect(css).toContain('--vybe-stop: #f52d58')
  })

  it('disables decorative motion when the user prefers reduced motion', () => {
    expect(css).toContain('prefers-reduced-motion: reduce')
    expect(css).toContain('.particle-field')
    expect(css).toContain('animation: none !important')
  })
})
