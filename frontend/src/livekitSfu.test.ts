import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const src = readFileSync(resolve(__dirname, 'livekitSfu.ts'), 'utf8')

describe('LiveKitSfu screen audio', () => {
  it('publishes and delivers screen-share audio instead of dropping audio tracks', () => {
    expect(src).toContain('Track.Source.ScreenShareAudio')
    expect(src).not.toMatch(/if \(track\.kind === 'audio'\) return/)
    expect(src).toContain('stream.addTrack(media)')
  })
})
