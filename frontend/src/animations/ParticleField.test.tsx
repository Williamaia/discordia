import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { ParticleField } from './ParticleField'

describe('ParticleField', () => {
  it('does not render when the user prefers reduced motion', () => {
    vi.stubGlobal(
      'matchMedia',
      vi.fn().mockReturnValue({
        matches: true,
        addEventListener: () => {},
        removeEventListener: () => {},
      }),
    )
    render(<ParticleField />)
    expect(screen.queryByTestId('particles')).not.toBeInTheDocument()
  })
})
