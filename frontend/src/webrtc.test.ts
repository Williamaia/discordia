import { describe, expect, it, vi } from 'vitest'
import type { SignalingClient } from './signaling'
import { WebRtcManager } from './webrtc'

function fakeSignaling(): SignalingClient {
  return {
    send: vi.fn(),
    connect: vi.fn(),
    close: vi.fn(),
    setJoinPayload: vi.fn(),
  } as unknown as SignalingClient
}

describe('WebRtcManager', () => {
  it('init does not request a microphone', async () => {
    const getUserMedia = vi.fn()
    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: { getUserMedia },
    })

    const manager = new WebRtcManager({
      signaling: fakeSignaling(),
      onRemoteStream: () => {},
      onRemoteStreamRemoved: () => {},
      onScreenShareEnded: () => {},
      onError: () => {},
    })

    await manager.init([], 'user-1')
    expect(getUserMedia).not.toHaveBeenCalled()
    await manager.destroy()
  })
})
