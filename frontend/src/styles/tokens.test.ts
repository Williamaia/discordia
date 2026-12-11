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

  it('defines spacing and motion tokens', () => {
    expect(css).toContain('--space-1: 4px')
    expect(css).toContain('--space-2: 8px')
    expect(css).toContain('--space-3: 12px')
    expect(css).toContain('--space-4: 16px')
    expect(css).toContain('--motion: 150ms')
  })

  it('disables decorative motion when the user prefers reduced motion', () => {
    expect(css).toContain('prefers-reduced-motion: reduce')
    expect(css).toContain('animation-duration: 0.01ms !important')
  })

  it('centers a 16:9 stage without stretching or a split dock', () => {
    expect(styles).toContain('width: 100vw')
    expect(styles).toContain('height: 100vh')
    expect(styles).toContain('min(100%, 1280px)')
    expect(styles).toContain('aspect-ratio: 16 / 9')
    expect(styles).not.toMatch(/\.stream-controls\s*\{[^}]*space-between/)
    expect(styles).toMatch(/\.stage-card\s*\{[^}]*height:\s*auto/)
    expect(styles).toMatch(/\.stage-card\s*\{[^}]*max-height:\s*100%/)
  })

  it('keeps VYBE lettering compact on the join card', () => {
    expect(styles).toMatch(/\.vybe-word\s*\{[^}]*font-size:\s*1\.8rem/)
    expect(styles).not.toContain('clamp(2.4rem')
    expect(styles).toMatch(/\.join-card\s*\{[^}]*box-shadow:\s*var\(--shadow\);/)
    expect(styles).not.toMatch(/\.join-card\s*\{[^}]*var\(--glow\)/)
  })
})
