import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const main = readFileSync(resolve(__dirname, '../../desktop/main.js'), 'utf8')
const pkg = readFileSync(resolve(__dirname, '../../desktop/package.json'), 'utf8')

describe('desktop shell identity and capture', () => {
  it('grants display media as video only', () => {
    expect(main).toContain('callback({ video: resolved.source })')
    expect(main).not.toContain('applicationLoopback')
    expect(main).not.toContain('audioForCapture')
  })

  it('shows VYBE without changing technical appId', () => {
    expect(main).toContain("title: 'VYBE — Screen Stream'")
    expect(pkg).toContain('"productName": "VYBE"')
    expect(pkg).toContain('"appId": "app.discordia.desktop"')
    expect(main).toContain('DISCORDIA_URL')
  })
})
