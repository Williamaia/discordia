import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const here = dirname(fileURLToPath(import.meta.url))
const css = readFileSync(resolve(here, 'tokens.css'), 'utf8')
const styles = readFileSync(resolve(here, '../styles.css'), 'utf8')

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
    expect(css).toContain('animation-duration: 0.01ms !important')
  })

  it('keeps VYBE lettering compact on the join card', () => {
    expect(styles).toMatch(/\.vybe-word\s*\{[^}]*font-size:\s*1\.8rem/)
    expect(styles).not.toContain('clamp(2.4rem')
    expect(styles).toMatch(/\.join-card\s*\{[^}]*box-shadow:\s*var\(--shadow\);/)
    expect(styles).not.toMatch(/\.join-card\s*\{[^}]*var\(--glow\)/)
  })
})
