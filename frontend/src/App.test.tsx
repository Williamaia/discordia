import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { JoinForm } from './components/JoinForm'
import { Participants } from './components/Participants/Participants'
import { StreamControls } from './components/StreamControls/StreamControls'
import { Sidebar } from './components/Sidebar/Sidebar'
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

  it('announces the brand as VYBE without extra heading or particles', () => {
    const { container } = render(<JoinForm onJoin={() => {}} error={null} connecting={false} />)
    expect(screen.getByRole('heading', { level: 1, name: 'VYBE' })).toBeInTheDocument()
    expect(container.querySelector('.vybe-logo-glyph')).toBeNull()
    expect(container.querySelector('.vybe-logo')).toHaveClass('is-wordmark')
    expect(screen.getByText('SCREEN STREAM')).toBeInTheDocument()
    expect(screen.queryByText('Entrar na sala')).not.toBeInTheDocument()
    expect(screen.queryByText(/compartilhamento de tela/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/voz/i)).not.toBeInTheDocument()
    expect(container.querySelector('.particle-field')).toBeNull()
    expect(container.querySelector('.graffiti-drift')).toBeNull()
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
  it('exposes start/stop and fixed 1080p without audio, 720p or long status copy', async () => {
    const user = userEvent.setup()
    const onToggleShare = vi.fn()
    const { container } = render(
      <StreamControls
        roomName="vybe-sala"
        sharing={false}
        onRoomNameChange={() => {}}
        onToggleShare={onToggleShare}
        onFullscreen={() => {}}
      />,
    )

    const panel = screen.getByTestId('controls-panel')
    expect(panel).toContainElement(screen.getByTestId('channel-name-input'))
    expect(panel).toContainElement(screen.getByTestId('quality-fixed'))
    expect(panel).toContainElement(screen.getByTestId('fullscreen-dock'))
    expect(panel).toContainElement(screen.getByTestId('screen-button'))
    expect(screen.getByTestId('quality-fixed')).toHaveTextContent('1080p')
    expect(screen.queryByTestId('quality-select')).not.toBeInTheDocument()
    expect(screen.queryByText('720p')).not.toBeInTheDocument()
    expect(screen.queryByTestId('mic-button')).not.toBeInTheDocument()
    expect(container.querySelectorAll('[data-testid="quality-fixed"], .quality-pill')).toHaveLength(1)
    await user.click(screen.getByTestId('screen-button'))
    expect(onToggleShare).toHaveBeenCalled()
  })

  it('uses the stop color copy while sharing', () => {
    render(
      <StreamControls
        roomName="vybe-sala"
        sharing
        onRoomNameChange={() => {}}
        onToggleShare={() => {}}
        onFullscreen={() => {}}
      />,
    )
    expect(screen.getByTestId('screen-button')).toHaveTextContent('Parar')
  })
})

describe('Sidebar and views', () => {
  it('lists stream and participants without settings or about in the nav', () => {
    render(
      <Sidebar active="stream" connected onSelect={() => {}} onLeave={() => {}} />,
    )
    expect(screen.getByTestId('nav-stream')).toHaveAttribute('aria-label', 'Stream')
    expect(screen.getByTestId('nav-stream')).toHaveAttribute('title', 'Stream')
    expect(screen.getByTestId('nav-participants')).toHaveAttribute('aria-label', 'Participantes')
    expect(screen.getByTestId('nav-participants')).toHaveAttribute('title', 'Participantes')
    expect(screen.queryByTestId('nav-settings')).not.toBeInTheDocument()
    expect(screen.queryByTestId('nav-about')).not.toBeInTheDocument()
    expect(screen.getByTestId('connection-status')).toBeInTheDocument()
  })

  it('keeps the stage and shows leave plus VYBE in the account menu', async () => {
    const user = userEvent.setup()
    render(
      <Sidebar active="stream" connected onSelect={() => {}} onLeave={() => {}} />,
    )
    expect(screen.queryByTestId('account-menu')).not.toBeInTheDocument()
    expect(screen.queryByTestId('settings-view')).not.toBeInTheDocument()
    expect(screen.queryByTestId('about-view')).not.toBeInTheDocument()

    await user.click(screen.getByTestId('account-menu-button'))
    const menu = screen.getByTestId('account-menu')
    expect(menu).toBeInTheDocument()
    expect(screen.getByTestId('leave-button')).toBeInTheDocument()
    expect(menu.textContent).toMatch(/VYBE — Screen Stream/)
    expect(menu.textContent).not.toMatch(/Discórdia/)
    expect(screen.getByTestId('nav-stream')).toBeInTheDocument()
  })
})
