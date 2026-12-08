import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  FULLSCREEN_FAILED_MESSAGE,
  SHARE_CANCELLED_MESSAGE,
  SHARE_FAILED_MESSAGE,
  messageForShareFailure,
  toggleElementFullscreen,
} from './userFacingErrors'

describe('messageForShareFailure', () => {
  it('keeps the cancel copy for NotAllowedError', () => {
    const error = new DOMException('Permission denied', 'NotAllowedError')
    expect(messageForShareFailure(error)).toBe(SHARE_CANCELLED_MESSAGE)
  })

  it('does not surface native English exception text', () => {
    const error = new Error(
      "Failed to execute 'getDisplayMedia' on 'MediaDevices': A CaptureController object may only be used with a single getDisplayMedia() invocation.",
    )
    expect(messageForShareFailure(error)).toBe(SHARE_FAILED_MESSAGE)
    expect(messageForShareFailure(error)).not.toContain('CaptureController')
    expect(messageForShareFailure(error)).not.toContain('getDisplayMedia')
  })
})

describe('toggleElementFullscreen', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('throws a Portuguese message when fullscreen is disabled', async () => {
    Object.defineProperty(document, 'fullscreenEnabled', {
      configurable: true,
      value: false,
    })
    const stage = document.createElement('div')
    await expect(toggleElementFullscreen(stage)).rejects.toThrow(FULLSCREEN_FAILED_MESSAGE)
  })

  it('throws a Portuguese message when requestFullscreen rejects', async () => {
    Object.defineProperty(document, 'fullscreenEnabled', {
      configurable: true,
      value: true,
    })
    const stage = document.createElement('div')
    stage.requestFullscreen = vi.fn().mockRejectedValue(new Error('blocked'))
    await expect(toggleElementFullscreen(stage)).rejects.toThrow(FULLSCREEN_FAILED_MESSAGE)
  })
})
