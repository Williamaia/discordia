import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const dir = dirname(fileURLToPath(import.meta.url))

describe('VYBE branding assets', () => {
  it('ships original mark and horizontal logos without TV-show artwork', () => {
    const mark = readFileSync(resolve(dir, 'logo-mark.svg'), 'utf8')
    const horizontal = readFileSync(resolve(dir, 'logo-horizontal.svg'), 'utf8')
    expect(mark).toContain('viewBox')
    expect(mark).toContain('#8500FF')
    expect(mark).toContain('#B8FF00')
    expect(horizontal).toContain('VYBE')
    expect(horizontal).toContain('SCREEN STREAM')
    expect(mark + horizontal).not.toMatch(/Fresh Prince|Bel-Air|Will Smith/i)
  })
})
