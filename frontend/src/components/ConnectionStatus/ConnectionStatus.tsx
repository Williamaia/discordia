interface ConnectionStatusProps {
  connected: boolean
}

export function ConnectionStatus({ connected }: ConnectionStatusProps) {
  return (
    <span
      className={`connection-dot${connected ? ' is-on' : ''}`}
      data-testid="connection-status"
      title={connected ? 'Conectado' : 'Offline'}
      aria-label={connected ? 'Conectado' : 'Offline'}
    />
  )
}
