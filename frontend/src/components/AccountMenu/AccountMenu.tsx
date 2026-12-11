import { useState } from 'react'
import { clearCredentials, loadCredentials } from '../../credentials'
import { IconGear } from '../Icons'

interface AccountMenuProps {
  onLeave: () => void
}

export function AccountMenu({ onLeave }: AccountMenuProps) {
  const [open, setOpen] = useState(false)
  const [remembered, setRemembered] = useState(() => Boolean(loadCredentials()))

  function forget() {
    clearCredentials()
    setRemembered(false)
  }

  return (
    <div className="account-menu">
      <button
        type="button"
        className={`sidebar-item${open ? ' is-active' : ''}`}
        data-testid="account-menu-button"
        data-tooltip="Menu"
        aria-label="Menu da conta"
        aria-expanded={open}
        title="Menu"
        onClick={() => setOpen((value) => !value)}
      >
        <IconGear size={18} />
      </button>
      {open && (
        <div className="account-popover" data-testid="account-menu" role="menu">
          <button
            type="button"
            className="btn stop"
            data-testid="leave-button"
            role="menuitem"
            onClick={onLeave}
          >
            Sair da sala
          </button>
          {remembered && (
            <button type="button" className="btn ghost" role="menuitem" onClick={forget}>
              Esquecer nome e token
            </button>
          )}
          <p className="account-about">VYBE — Screen Stream</p>
        </div>
      )}
    </div>
  )
}
