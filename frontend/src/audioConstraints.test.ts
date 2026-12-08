import { describe, expect, it } from 'vitest'
import { sanitizeAudioInputLabel } from './audioConstraints'

describe('sanitizeAudioInputLabel', () => {
  it('strips a trailing USB VID:PID', () => {
    expect(sanitizeAudioInputLabel('HyperX Cloud III Wireless (03f0:05b7)')).toBe(
      'HyperX Cloud III Wireless',
    )
    expect(
      sanitizeAudioInputLabel('Default - Microfone (HyperX Cloud III Wireless) (03f0:05b7)'),
    ).toBe('Default - Microfone (HyperX Cloud III Wireless)')
  })

  it('leaves labels without VID:PID unchanged', () => {
    expect(sanitizeAudioInputLabel('Microfone (Realtek Audio)')).toBe('Microfone (Realtek Audio)')
    expect(sanitizeAudioInputLabel('Entrada padrão')).toBe('Entrada padrão')
  })
})
