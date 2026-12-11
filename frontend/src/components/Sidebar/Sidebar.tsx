import { Logo } from '../Logo/Logo'
import { ConnectionStatus } from '../ConnectionStatus/ConnectionStatus'
import { IconGear, IconInfo, IconScreen, IconUsers } from '../Icons'

export type RoomView = 'stream' | 'participants' | 'settings' | 'about'

interface SidebarProps {
  active: RoomView
  connected: boolean
  roomName: string
  onSelect: (view: RoomView) => void
}

const ITEMS: { id: RoomView; label: string; icon: typeof IconScreen }[] = [
  { id: 'stream', label: 'Stream', icon: IconScreen },
  { id: 'participants', label: 'Participantes', icon: IconUsers },
  { id: 'settings', label: 'Configurações', icon: IconGear },
  { id: 'about', label: 'Sobre', icon: IconInfo },
]

export function Sidebar({ active, connected, roomName, onSelect }: SidebarProps) {
  return (
    <aside className="vybe-sidebar" data-testid="sidebar">
      <div className="sidebar-brand">
        <Logo variant="horizontal" />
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
              aria-current={isActive ? 'page' : undefined}
              onClick={() => onSelect(item.id)}
            >
              <Icon size={18} />
              {item.label}
            </button>
          )
        })}
      </nav>

      <ConnectionStatus connected={connected} roomName={roomName} />
    </aside>
  )
}
