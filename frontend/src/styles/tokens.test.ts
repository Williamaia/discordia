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
    expect(css).toContain('--vybe-neon: #b8ff00')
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
    expect(styles).not.toContain('min(100%, 1280px)')
    expect(styles).toContain('aspect-ratio: 16 / 9')
    expect(styles).not.toMatch(/\.stream-controls\s*\{[^}]*space-between/)
    expect(styles).toMatch(/\.stage-card\s*\{[^}]*max-width:\s*100%/)
    expect(styles).toMatch(/\.stage-card\s*\{[^}]*max-height:\s*100%/)
  })

  it('themes glass surfaces instead of hardcoded purple fills', () => {
    expect(styles).toContain('--glass:')
    expect(styles).toMatch(/\.participants-panel\s*\{[^}]*background:\s*var\(--glass\)/)
    expect(styles).toMatch(/\.panel-card\s*\{[^}]*background:\s*var\(--glass\)/)
    expect(styles).not.toMatch(/rgba\(17,\s*11,\s*32/)
    expect(styles).not.toMatch(/rgba\(8,\s*6,\s*16/)
    expect(css).toContain("[data-theme='blue-ice']")
    expect(css).toContain('--vybe-black-2: #0a1220')
  })

  it('hides the stage overlay until hover or focus', () => {
    expect(styles).toMatch(/\.stream-controls\s*\{[^}]*opacity:\s*0/)
    expect(styles).toContain('.stage-card:hover .stream-controls')
    expect(styles).toContain('.stage-card:focus-within .stream-controls')
    expect(styles).toContain('.stage-card.is-revealed .stream-controls')
    expect(styles).toContain('.controls-group')
    expect(styles).toContain('.dock-btn')
  })

  it('places members beside the stage and under it on a narrow window', () => {
    expect(styles).toMatch(/\.workspace-main\s*\{[^}]*220px/)
    expect(styles).not.toContain('stage-column.is-hidden')
    expect(styles).toContain('@media (max-width: 900px)')
    expect(styles).toMatch(/\.participants-panel\s*\{[^}]*width:\s*100%/)
  })

  it('defines five named theme palettes', () => {
    expect(css).toContain("[data-theme='violet-green']")
    expect(css).toContain("[data-theme='blue-ice']")
    expect(css).toContain("[data-theme='black-red']")
    expect(css).toContain("[data-theme='pink-yellow']")
    expect(css).toContain("[data-theme='green-black']")
    expect(css).toContain('#8500ff')
    expect(css).toContain('#b8ff00')
    expect(css).toContain('#2f6bff')
    expect(css).toContain('#d7f3ff')
    expect(css).toContain('#141414')
    expect(css).toContain('#f52d58')
    expect(css).toContain('#ff4f9a')
    expect(css).toContain('#ffe14a')
    expect(css).toContain('#1ed760')
    expect(css).toContain('#080610')
  })

  it('keeps VYBE lettering compact on the join card', () => {
    expect(styles).toMatch(/\.vybe-word\s*\{[^}]*font-size:\s*1\.8rem/)
    expect(styles).not.toContain('clamp(2.4rem')
    expect(styles).toMatch(/\.join-card\s*\{[^}]*box-shadow:\s*var\(--shadow\);/)
    expect(styles).not.toMatch(/\.join-card\s*\{[^}]*var\(--glow\)/)
  })
})
