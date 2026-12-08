import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { FULLSCREEN_FAILED_MESSAGE } from '../userFacingErrors'
import { ScreenStage } from './ScreenStage'

beforeEach(() => {
  HTMLMediaElement.prototype.play = vi.fn().mockResolvedValue(undefined)
})

const idleProps = {
  stream: null,
  sharerName: null,
  isLocal: false,
  channelName: 'sala-geral',
  screenQuality: '1080p' as const,
  isLive: false,
}

describe('ScreenStage', () => {
  it('hides quality and FPS when nobody is sharing', () => {
    const { container } = render(<ScreenStage {...idleProps} />)
    expect(screen.queryByTestId('quality-badge')).not.toBeInTheDocument()
    expect(container.textContent).not.toMatch(/FPS/i)
    expect(container.textContent).not.toMatch(/1080p/)
  })

  it('shows the quality badge while sharing', () => {
    render(<ScreenStage {...idleProps} stream={new MediaStream()} isLive />)
    expect(screen.getByTestId('quality-badge').textContent).toMatch(/FPS/)
  })

  it('reports a Portuguese error when fullscreen is blocked', async () => {
    const user = userEvent.setup()
    const onFullscreenError = vi.fn()
    Object.defineProperty(document, 'fullscreenEnabled', {
      configurable: true,
      value: false,
    })

    render(
      <ScreenStage
        {...idleProps}
        stream={new MediaStream()}
        onFullscreenError={onFullscreenError}
      />,
    )

    await user.click(screen.getByTestId('fullscreen-button'))
    expect(onFullscreenError).toHaveBeenCalledWith(FULLSCREEN_FAILED_MESSAGE)
  })
})
