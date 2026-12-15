import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { acquireGameDisplayMedia } from './screenCapture'
import { getScreenQuality } from './screenQuality'

describe('acquireGameDisplayMedia', () => {
  beforeEach(() => {
    class FakeCaptureController {
      setFocusBehavior() {}
    }
    vi.stubGlobal('CaptureController', FakeCaptureController)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('uses a different CaptureController on the fallback getDisplayMedia', async () => {
    const getDisplayMedia = vi
      .fn()
      .mockRejectedValueOnce(new Error('Invalid constraint'))
      .mockResolvedValueOnce(new MediaStream())

    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: { getDisplayMedia },
    })

    await acquireGameDisplayMedia(getScreenQuality('1080p'))

    expect(getDisplayMedia).toHaveBeenCalledTimes(2)
    const first = getDisplayMedia.mock.calls[0][0] as { controller?: object }
    const second = getDisplayMedia.mock.calls[1][0] as { controller?: object }
    expect(first.controller).toBeTruthy()
    expect(second.controller).toBeTruthy()
    expect(first.controller).not.toBe(second.controller)
  })

  it('requests window audio without system mix from getDisplayMedia', async () => {
    const getDisplayMedia = vi.fn().mockResolvedValue(new MediaStream())
    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: { getDisplayMedia },
    })

    await acquireGameDisplayMedia(getScreenQuality('1080p'))

    const options = getDisplayMedia.mock.calls[0][0] as {
      audio?: boolean | MediaTrackConstraints
      systemAudio?: string
    }
    expect(options.audio).not.toBe(false)
    expect(options.systemAudio).toBe('exclude')
  })
})
