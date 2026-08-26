import { afterEach, describe, expect, it, vi } from 'vitest'
import { playRoomSound, preloadRoomSounds, isSoundboardId } from './roomSounds'

describe('roomSounds', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('plays the requested clip', () => {
    const play = vi.fn().mockResolvedValue(undefined)
    const AudioMock = vi.fn().mockImplementation(() => ({ play, volume: 1, preload: '', src: '' }))
    vi.stubGlobal('Audio', AudioMock)

    playRoomSound('join')

    expect(AudioMock).toHaveBeenCalledWith('/sounds/join.mp3')
    expect(play).toHaveBeenCalled()
  })

  it('preloads every room clip', () => {
    const AudioMock = vi.fn().mockImplementation(() => ({
      play: vi.fn().mockResolvedValue(undefined),
      volume: 1,
      preload: '',
      src: '',
      load: vi.fn(),
    }))
    vi.stubGlobal('Audio', AudioMock)

    preloadRoomSounds()

    expect(AudioMock).toHaveBeenCalledTimes(5)
  })

  it('accepts the soundboard clip id', () => {
    expect(isSoundboardId('strima')).toBe(true)
    expect(isSoundboardId('join')).toBe(false)
  })
})
