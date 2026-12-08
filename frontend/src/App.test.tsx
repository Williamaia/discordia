import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { JoinForm } from './components/JoinForm'
import { ParticipantList } from './components/ParticipantList'
import { VoiceDock } from './components/VoiceDock'
import type { Participant } from './types'

describe('JoinForm', () => {
  it('renders name, token and enter button', () => {
    render(<JoinForm onJoin={() => {}} error={null} connecting={false} />)
    expect(screen.getByTestId('name-input')).toBeInTheDocument()
    expect(screen.getByTestId('token-input')).toBeInTheDocument()
    expect(screen.getByTestId('join-button')).toHaveTextContent('Entrar')
  })

  it('shows error banner', () => {
    render(<JoinForm onJoin={() => {}} error="Esta sala está cheia." connecting={false} />)
    expect(screen.getByTestId('join-error')).toHaveTextContent('Esta sala está cheia.')
  })

  it('submits name and token', async () => {
    const user = userEvent.setup()
    const onJoin = vi.fn()
    render(<JoinForm onJoin={onJoin} error={null} connecting={false} />)

    await user.type(screen.getByTestId('name-input'), 'William')
    await user.type(screen.getByTestId('token-input'), 'abc123')
    await user.click(screen.getByTestId('join-button'))

    expect(onJoin).toHaveBeenCalledWith('William', 'abc123')
  })

  it('shows connecting state', () => {
    render(<JoinForm onJoin={() => {}} error={null} connecting />)
    expect(screen.getByTestId('join-button')).toHaveTextContent('Conectando…')
    expect(screen.getByTestId('join-button')).toBeDisabled()
  })

  it('masks the token until the user reveals it', async () => {
    const user = userEvent.setup()
    render(<JoinForm onJoin={() => {}} error={null} connecting={false} />)
    const input = screen.getByTestId('token-input')
    expect(input).toHaveAttribute('type', 'password')

    await user.type(input, 'secret-token')
    expect(input).toHaveValue('secret-token')
    expect(input).toHaveAttribute('type', 'password')

    await user.click(screen.getByTestId('token-visibility'))
    expect(input).toHaveAttribute('type', 'text')
    expect(input).toHaveValue('secret-token')

    await user.click(screen.getByTestId('token-visibility'))
    expect(input).toHaveAttribute('type', 'password')
  })

  it('announces the brand as Discórdia', () => {
    render(<JoinForm onJoin={() => {}} error={null} connecting={false} />)
    expect(screen.getByRole('heading', { level: 1, name: 'Discórdia' })).toBeInTheDocument()
  })
})

describe('ParticipantList', () => {
  it('renders participant states', () => {
    const participants: Participant[] = [
      { userId: '1', name: 'William', micEnabled: true, sharingScreen: false },
      { userId: '2', name: 'Maria', micEnabled: false, sharingScreen: true },
    ]
    render(
      <ParticipantList
        participants={participants}
        localUserId="1"
        speakingIds={new Set(['1'])}
      />,
    )
    expect(screen.getByText(/William/)).toBeInTheDocument()
    expect(screen.getByText(/Maria/)).toBeInTheDocument()
    expect(screen.getByTestId('participant-1').className).toContain('speaking')
  })
})

describe('VoiceDock', () => {
  const baseProps = {
    channelName: 'sala-geral',
    micEnabled: true,
    deafened: false,
    noiseSuppression: true,
    sharingScreen: false,
    micAvailable: true,
    audioInputs: [],
    audioInputId: '',
    onAudioInputChange: () => {},
    screenQuality: '1080p' as const,
    outputVolume: 1,
    shareVolume: 0.35,
    hasShareAudio: false,
    onToggleMic: () => {},
    onToggleDeafen: () => {},
    onToggleNoise: () => {},
    onToggleScreen: () => {},
    onScreenQualityChange: () => {},
    onOutputVolumeChange: () => {},
    onShareVolumeChange: () => {},
    onFullscreen: () => {},
    onLeave: () => {},
    onPlayStrima: () => {},
  }

  it('exposes mic, screen and leave actions', async () => {
    const user = userEvent.setup()
    const onToggleMic = vi.fn()
    const onToggleScreen = vi.fn()
    const onLeave = vi.fn()
    const onScreenQualityChange = vi.fn()
    const onPlayStrima = vi.fn()

    render(
      <VoiceDock
        {...baseProps}
        onScreenQualityChange={onScreenQualityChange}
        onToggleMic={onToggleMic}
        onToggleScreen={onToggleScreen}
        onLeave={onLeave}
        onPlayStrima={onPlayStrima}
      />,
    )

    expect(screen.getByTestId('quality-select')).toHaveValue('1080p')
    expect(screen.queryByRole('option', { name: '4K' })).not.toBeInTheDocument()
    expect(screen.queryByRole('option', { name: '1440p' })).not.toBeInTheDocument()
    await user.selectOptions(screen.getByTestId('quality-select'), '720p')
    expect(onScreenQualityChange).toHaveBeenCalledWith('720p')

    await user.click(screen.getByTestId('mic-button'))
    await user.click(screen.getByTestId('screen-button'))
    await user.click(screen.getByTestId('leave-button'))
    await user.click(screen.getByTestId('strima-button'))

    expect(onToggleMic).toHaveBeenCalled()
    expect(onToggleScreen).toHaveBeenCalled()
    expect(onLeave).toHaveBeenCalled()
    expect(onPlayStrima).toHaveBeenCalled()
  })

  it('disables quality select while sharing', () => {
    render(<VoiceDock {...baseProps} sharingScreen />)
    expect(screen.getByTestId('quality-select')).toBeDisabled()
    expect(screen.getByTestId('screen-button')).toBeInTheDocument()
  })
})
