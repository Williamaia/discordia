import { useState } from 'react'
import { clearCredentials, loadCredentials } from '../../credentials'
import { IconGear } from '../Icons'

export function AccountMenu() {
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
