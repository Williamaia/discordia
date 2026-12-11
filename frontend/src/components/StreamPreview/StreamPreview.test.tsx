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
  isLive: false,
  canStart: true,
  onStart: () => {},
}

describe('StreamPreview', () => {
  it('shows the idle invite without live metrics', () => {
    const { container } = render(<StreamPreview {...idleProps} />)
    expect(screen.getByTestId('stage-start')).toBeInTheDocument()
    expect(screen.queryByText('AO VIVO')).not.toBeInTheDocument()
    expect(container.textContent).not.toMatch(/FPS/i)
    expect(screen.queryByTestId('quality-badge')).not.toBeInTheDocument()
  })

  it('shows AO VIVO and 1080p while sharing', () => {
    render(<StreamPreview {...idleProps} stream={new MediaStream()} isLive />)
    expect(screen.getByText('AO VIVO')).toBeInTheDocument()
    expect(screen.getByTestId('quality-badge')).toHaveTextContent('1080p')
    expect(screen.getByTestId('quality-badge').textContent).not.toMatch(/FPS/i)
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

    await user.click(screen.getByTestId('fullscreen-button'))
    expect(onFullscreenError).toHaveBeenCalledWith(FULLSCREEN_FAILED_MESSAGE)
  })
})
