import { describe, expect, it } from 'vitest'
import {
  getScreenQuality,
  SCREEN_SHARE_CAPACITY_VIEWERS,
  screenShareSendParams,
} from './screenQuality'

describe('screenShareSendParams', () => {
  const preset = getScreenQuality('1080p')
  const capture = { width: 1920, height: 1080 }

  it('keeps 1080p for a single viewer, with a small fps cap for headroom', () => {
    const send = screenShareSendParams(capture, preset, 1)
    expect(send.maxBitrate).toBe(preset.maxBitrate)
    expect(send.maxFramerate).toBe(24)
    expect(send.scaleResolutionDownBy).toBe(1)
  })

  it('encodes a 5-person call as if 8 were watching (2× headroom)', () => {
    const send = screenShareSendParams(capture, preset, 4)
    expect(send.maxBitrate).toBe(2_000_000)
    expect(send.maxFramerate).toBe(20)
    expect(send.scaleResolutionDownBy).toBeCloseTo(1920 / 854)
  })

  it('still has a 30-person profile even though the room cap is 15', () => {
    const send = screenShareSendParams(capture, preset, SCREEN_SHARE_CAPACITY_VIEWERS)
    expect(send.maxFramerate).toBe(15)
    expect(send.scaleResolutionDownBy).toBeCloseTo(1920 / 640)
    expect(send.maxBitrate).toBeGreaterThanOrEqual(250_000)
    expect(send.maxBitrate).toBeLessThanOrEqual(400_000)
  })
})
