interface ConnectionStatusProps {
  connected: boolean
  roomName: string
}

export function ConnectionStatus({ connected, roomName }: ConnectionStatusProps) {
  return (
    <div className="connection-status" data-testid="connection-status">
      <span className={`connection-dot${connected ? ' is-on' : ''}`} aria-hidden />
      <div>
        <strong>{connected ? 'Conectado' : 'Offline'}</strong>
        <span>Sala: {roomName}</span>
      </div>
    </div>
  )
}
