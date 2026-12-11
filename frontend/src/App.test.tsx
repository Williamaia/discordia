import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { JoinForm } from './components/JoinForm'
import { Participants } from './components/Participants/Participants'
import { StreamControls } from './components/StreamControls/StreamControls'
import { Sidebar } from './components/Sidebar/Sidebar'
import { SettingsView } from './views/SettingsView'
import { AboutView } from './views/AboutView'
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

  it('announces the brand as VYBE and talks about screen share', () => {
    render(<JoinForm onJoin={() => {}} error={null} connecting={false} />)
    expect(screen.getByRole('heading', { level: 1, name: 'VYBE' })).toBeInTheDocument()
    expect(screen.getByText(/compartilhamento de tela/i)).toBeInTheDocument()
    expect(screen.queryByText(/voz/i)).not.toBeInTheDocument()
  })
})

describe('Participants', () => {
  it('renders online cards without microphone UI', () => {
    const participants: Participant[] = [
      { userId: '1', name: 'William', micEnabled: true, sharingScreen: false },
      { userId: '2', name: 'Maria', micEnabled: false, sharingScreen: true },
    ]
    render(<Participants participants={participants} localUserId="1" />)
    expect(screen.getByText(/William/)).toBeInTheDocument()
    expect(screen.getByText(/Maria/)).toBeInTheDocument()
    expect(screen.getByTestId('participant-1').textContent).toMatch(/Online/)
    expect(screen.getByTestId('participant-2').querySelector('.owner-crown')).toBeTruthy()
    expect(screen.queryByTitle('Microfone desativado')).not.toBeInTheDocument()
  })
})

describe('StreamControls', () => {
  it('exposes start/stop and fixed 1080p without audio or 720p', async () => {
    const user = userEvent.setup()
    const onToggleShare = vi.fn()
    render(
      <StreamControls
        roomName="vybe-sala"
        connected
        sharing={false}
        isLive={false}
        onRoomNameChange={() => {}}
        onToggleShare={onToggleShare}
        onFullscreen={() => {}}
      />,
    )

    expect(screen.getByTestId('quality-fixed')).toHaveTextContent('1080p')
    expect(screen.queryByTestId('quality-select')).not.toBeInTheDocument()
    expect(screen.queryByText('720p')).not.toBeInTheDocument()
    expect(screen.queryByTestId('mic-button')).not.toBeInTheDocument()
    await user.click(screen.getByTestId('screen-button'))
    expect(onToggleShare).toHaveBeenCalled()
  })

  it('uses the stop color copy while sharing', () => {
    render(
      <StreamControls
        roomName="vybe-sala"
        connected
        sharing
        isLive
        onRoomNameChange={() => {}}
        onToggleShare={() => {}}
        onFullscreen={() => {}}
      />,
    )
    expect(screen.getByTestId('screen-button')).toHaveTextContent('Parar Stream')
  })
})

describe('Sidebar and views', () => {
  it('lists the four room menus', () => {
    render(
      <Sidebar active="stream" connected roomName="vybe-sala" onSelect={() => {}} />,
    )
    expect(screen.getByTestId('nav-stream')).toBeInTheDocument()
    expect(screen.getByTestId('nav-participants')).toBeInTheDocument()
    expect(screen.getByTestId('nav-settings')).toBeInTheDocument()
    expect(screen.getByTestId('nav-about')).toBeInTheDocument()
  })

  it('settings has no audio section', () => {
    render(<SettingsView onLeave={() => {}} />)
    expect(screen.getByTestId('settings-view').textContent).not.toMatch(/microfone|volume|mute/i)
  })

  it('about identifies VYBE — Screen Stream', () => {
    render(<AboutView />)
    expect(screen.getByTestId('about-view').textContent).toMatch(/VYBE — Screen Stream/)
    expect(screen.getByTestId('about-view').textContent).not.toMatch(/Discórdia/)
  })
})
