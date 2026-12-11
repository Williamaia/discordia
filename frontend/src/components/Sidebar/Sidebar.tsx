import { AccountMenu } from '../AccountMenu/AccountMenu'
import { Logo } from '../Logo/Logo'
import { ConnectionStatus } from '../ConnectionStatus/ConnectionStatus'
import { IconScreen, IconUsers } from '../Icons'

export type RoomView = 'stream' | 'participants'

interface SidebarProps {
  active: RoomView
  connected: boolean
  onSelect: (view: RoomView) => void
  onLeave: () => void
}

const ITEMS: { id: 'stream' | 'participants'; label: string; icon: typeof IconScreen }[] = [
  { id: 'stream', label: 'Stream', icon: IconScreen },
  { id: 'participants', label: 'Participantes', icon: IconUsers },
]

export function Sidebar({ active, connected, onSelect, onLeave }: SidebarProps) {
  return (
    <aside className="vybe-sidebar" data-testid="sidebar">
      <div className="sidebar-brand">
        <Logo variant="mark" />
      </div>

      <nav className="sidebar-nav" aria-label="Sala">
        {ITEMS.map((item) => {
          const Icon = item.icon
          const isActive = active === item.id
          return (
            <button
              key={item.id}
              type="button"
              className={`sidebar-item${isActive ? ' is-active' : ''}`}
              data-testid={`nav-${item.id}`}
              data-tooltip={item.label}
              aria-label={item.label}
              title={item.label}
              aria-current={isActive ? 'page' : undefined}
              onClick={() => onSelect(item.id)}
            >
              <Icon size={18} />
            </button>
          )
        })}
      </nav>

      <div className="sidebar-account">
        <ConnectionStatus connected={connected} />
        <AccountMenu onLeave={onLeave} />
      </div>
    </aside>
  )
}
