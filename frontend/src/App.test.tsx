import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { JoinForm } from './components/JoinForm'
import { THEME_STORAGE_KEY } from './theme'
import { Participants } from './components/Participants/Participants'
import { StreamControls } from './components/StreamControls/StreamControls'
import { StreamPreview } from './components/StreamPreview/StreamPreview'
import { Sidebar } from './components/Sidebar/Sidebar'
import type { Participant } from './types'

describe('JoinForm', () => {
  afterEach(() => {
    window.localStorage.removeItem(THEME_STORAGE_KEY)
    delete document.documentElement.dataset.theme
  })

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

  it('lists five themes and applies one immediately without remembering credentials', async () => {
    const user = userEvent.setup()
    render(<JoinForm onJoin={() => {}} error={null} connecting={false} />)

    expect(screen.getByRole('button', { name: 'Roxo e verde' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Azul e gelo' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Preto e vermelho' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Rosa e amarelo' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Verde e preto' })).toBeInTheDocument()
    expect(screen.getByTestId('theme-picker').querySelectorAll('.theme-swatch')).toHaveLength(5)

    await user.click(screen.getByTestId('theme-blue-ice'))
    expect(document.documentElement.dataset.theme).toBe('blue-ice')
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('blue-ice')

    await user.click(screen.getByTestId('remember-checkbox'))
    expect(screen.getByTestId('remember-checkbox')).not.toBeChecked()
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('blue-ice')
  })
})

describe('Participants', () => {
  it('renders online rows without microphone UI', () => {
    const participants: Participant[] = [
      { userId: '1', name: 'William', micEnabled: true, sharingScreen: false },
      { userId: '2', name: 'Maria', micEnabled: false, sharingScreen: true },
    ]
    render(<Participants participants={participants} localUserId="1" />)
    expect(screen.getByText('Na sala (2)')).toBeInTheDocument()
    expect(screen.getByText(/William/)).toBeInTheDocument()
    expect(screen.getByText(/Maria/)).toBeInTheDocument()
    expect(screen.getByTestId('participant-1').textContent).toMatch(/Online/)
    expect(screen.getByTestId('participant-1').textContent).toMatch(/Você/)
    expect(screen.getByTestId('participant-2').querySelector('.owner-crown')).toBeTruthy()
    expect(screen.queryByTitle('Microfone desativado')).not.toBeInTheDocument()
  })
})

describe('Room layout', () => {
  it('shows the stage and member list together', () => {
    const participants: Participant[] = [
      { userId: '1', name: 'William', micEnabled: true, sharingScreen: false },
    ]
    render(
      <div className="workspace-main">
        <div className="stage-column">
          <StreamPreview stream={null} sharerName={null} isLocal={false} />
        </div>
        <Participants participants={participants} localUserId="1" />
      </div>,
    )
    expect(screen.getByTestId('screen-stage')).toBeInTheDocument()
    expect(screen.getByTestId('participants-panel')).toBeInTheDocument()
    expect(screen.queryByTestId('nav-participants')).not.toBeInTheDocument()
  })
})

describe('StreamControls', () => {
  it('exposes start/stop and fixed 1080p without audio, 720p or long status copy', async () => {
    const user = userEvent.setup()
    const onToggleShare = vi.fn()
    const onLeave = vi.fn()
    const { container } = render(
      <StreamControls
        roomName="vybe-sala"
        sharing={false}
        onRoomNameChange={() => {}}
        onToggleShare={onToggleShare}
        onFullscreen={() => {}}
        onLeave={onLeave}
      />,
    )

    const panel = screen.getByTestId('controls-panel')
    expect(panel).toContainElement(screen.getByTestId('channel-name-input'))
    expect(panel).toContainElement(screen.getByTestId('quality-fixed'))
    expect(panel).toContainElement(screen.getByTestId('fullscreen-dock'))
    expect(panel).toContainElement(screen.getByTestId('screen-button'))
    expect(panel).toContainElement(screen.getByTestId('leave-button'))
    expect(screen.getByTestId('leave-button')).toHaveAttribute('aria-label', 'Sair da sala')
    expect(screen.getByTestId('quality-fixed')).toHaveTextContent('1080p')
    expect(screen.queryByTestId('quality-select')).not.toBeInTheDocument()
    expect(screen.queryByText('720p')).not.toBeInTheDocument()
    expect(screen.queryByTestId('mic-button')).not.toBeInTheDocument()
    expect(container.querySelectorAll('[data-testid="quality-fixed"], .quality-pill')).toHaveLength(1)
    await user.click(screen.getByTestId('screen-button'))
    expect(onToggleShare).toHaveBeenCalled()
    await user.click(screen.getByTestId('leave-button'))
    expect(onLeave).toHaveBeenCalled()
  })

  it('uses the stop color copy while sharing', () => {
    render(
      <StreamControls
        roomName="vybe-sala"
        sharing
        onRoomNameChange={() => {}}
        onToggleShare={() => {}}
        onFullscreen={() => {}}
        onLeave={() => {}}
      />,
    )
    expect(screen.getByTestId('screen-button')).toHaveAttribute('aria-label', 'Parar')
  })

  it('nests the overlay on the stage and reveals it on hover', async () => {
    const user = userEvent.setup()
    render(
      <StreamPreview stream={null} sharerName={null} isLocal={false}>
        <StreamControls
          roomName="vybe-sala"
          sharing={false}
          onRoomNameChange={() => {}}
          onToggleShare={() => {}}
          onFullscreen={() => {}}
          onLeave={() => {}}
        />
      </StreamPreview>,
    )

    const stage = screen.getByTestId('screen-stage')
    const dock = screen.getByTestId('controls')
    expect(stage).toContainElement(dock)
    expect(stage).not.toHaveClass('is-revealed')

    await user.hover(stage)
    expect(stage).toHaveClass('is-revealed')

    await user.unhover(stage)
    expect(stage).not.toHaveClass('is-revealed')
  })
})

describe('Sidebar and views', () => {
  it('keeps mark and account without stream or participants nav', () => {
    const { container } = render(<Sidebar connected />)
    expect(container.querySelector('.vybe-logo-mark')).toBeTruthy()
    expect(screen.getByTestId('connection-status')).toBeInTheDocument()
    expect(screen.getByTestId('account-menu-button')).toHaveAttribute('title', 'Menu')
    expect(screen.getByTestId('account-menu-button')).toHaveAttribute('aria-label', 'Menu da conta')
    expect(screen.queryByTestId('nav-stream')).not.toBeInTheDocument()
    expect(screen.queryByTestId('nav-participants')).not.toBeInTheDocument()
    expect(screen.queryByTestId('nav-settings')).not.toBeInTheDocument()
    expect(screen.queryByTestId('nav-about')).not.toBeInTheDocument()
  })

  it('keeps the stage and shows VYBE in the account menu without leave', async () => {
    const user = userEvent.setup()
    render(<Sidebar connected />)
    expect(screen.queryByTestId('account-menu')).not.toBeInTheDocument()
    expect(screen.queryByTestId('settings-view')).not.toBeInTheDocument()
    expect(screen.queryByTestId('about-view')).not.toBeInTheDocument()

    await user.click(screen.getByTestId('account-menu-button'))
    const menu = screen.getByTestId('account-menu')
    expect(menu).toBeInTheDocument()
    expect(screen.queryByTestId('leave-button')).not.toBeInTheDocument()
    expect(menu.textContent).toMatch(/VYBE — Screen Stream/)
    expect(menu.textContent).not.toMatch(/Discórdia/)
    expect(screen.queryByTestId('nav-stream')).not.toBeInTheDocument()
  })
})
