import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { FULLSCREEN_FAILED_MESSAGE } from '../../userFacingErrors'
import { StreamPreview } from './StreamPreview'

beforeEach(() => {
  HTMLMediaElement.prototype.play = vi.fn().mockResolvedValue(undefined)
})

const idleProps = {
  stream: null,
  sharerName: null,
  isLocal: false,
}

describe('StreamPreview', () => {
  it('shows an empty idle stage without live metrics or a start CTA', () => {
    const { container } = render(<StreamPreview {...idleProps} />)
    expect(screen.getByTestId('stage-idle')).toBeInTheDocument()
    expect(screen.getByText('Pronto para transmitir')).toBeInTheDocument()
    expect(screen.getByText('Use Iniciar na barra abaixo')).toBeInTheDocument()
    expect(screen.queryByTestId('stage-start')).not.toBeInTheDocument()
    expect(screen.queryByText('AO VIVO')).not.toBeInTheDocument()
    expect(container.textContent).not.toMatch(/FPS/i)
    expect(screen.queryByTestId('quality-badge')).not.toBeInTheDocument()
    expect(container.querySelector('.particle-field')).toBeNull()
    expect(container.querySelector('.vybe-word')).toBeNull()
  })

  it('shows AO VIVO and the sharer without duplicating 1080p', () => {
    render(
      <StreamPreview {...idleProps} stream={new MediaStream()} sharerName="Maria" isLocal />,
    )
    expect(screen.getByText('AO VIVO')).toBeInTheDocument()
    expect(screen.getByText(/Maria está transmitindo/)).toBeInTheDocument()
    expect(screen.queryByTestId('quality-badge')).not.toBeInTheDocument()
    expect(screen.queryByTestId('fullscreen-button')).not.toBeInTheDocument()
    expect(screen.queryByText('1080p')).not.toBeInTheDocument()
  })

  it('reports a Portuguese error when fullscreen is blocked', async () => {
    const user = userEvent.setup()
    const onFullscreenError = vi.fn()
    Object.defineProperty(document, 'fullscreenEnabled', {
      configurable: true,
      value: false,
    })

    render(
      <StreamPreview
        {...idleProps}
        stream={new MediaStream()}
        onFullscreenError={onFullscreenError}
      />,
    )

    await user.dblClick(screen.getByTestId('screen-video'))
    expect(onFullscreenError).toHaveBeenCalledWith(FULLSCREEN_FAILED_MESSAGE)
  })
})
