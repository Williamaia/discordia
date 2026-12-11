import { AccountMenu } from '../AccountMenu/AccountMenu'
import { Logo } from '../Logo/Logo'
import { ConnectionStatus } from '../ConnectionStatus/ConnectionStatus'

interface SidebarProps {
  connected: boolean
}

export function Sidebar({ connected }: SidebarProps) {
  return (
    <aside className="vybe-sidebar" data-testid="sidebar">
      <div className="sidebar-brand">
        <Logo variant="mark" />
      </div>

      <div className="sidebar-account">
        <ConnectionStatus connected={connected} />
        <AccountMenu />
      </div>
    </aside>
  )
}
