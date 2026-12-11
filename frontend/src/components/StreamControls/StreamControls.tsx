import { IconExpand, IconPhoneHangup, IconScreen, IconScreenOff } from '../Icons'

interface StreamControlsProps {
  roomName: string
  sharing: boolean
  onRoomNameChange: (name: string) => void
  onToggleShare: () => void
  onFullscreen: () => void
  onLeave: () => void
}

export function StreamControls({
  roomName,
  sharing,
  onRoomNameChange,
  onToggleShare,
  onFullscreen,
  onLeave,
}: StreamControlsProps) {
  return (
    <footer className="stream-controls" data-testid="controls">
      <div className="controls-panel" data-testid="controls-panel">
        <input
          className="room-name-input"
          data-testid="channel-name-input"
          value={roomName}
          maxLength={48}
          aria-label="Nome da sala"
          onChange={(e) => onRoomNameChange(e.target.value)}
        />
        <span className="quality-pill" data-testid="quality-fixed">
          1080p
        </span>
        <button
          type="button"
          className="icon-btn"
          data-testid="fullscreen-dock"
          title="Tela cheia"
          onClick={onFullscreen}
        >
          <IconExpand size={16} />
        </button>
        <button
          type="button"
          className={sharing ? 'btn stop' : 'btn primary'}
          data-testid="screen-button"
          onClick={onToggleShare}
        >
          {sharing ? <IconScreenOff size={16} /> : <IconScreen size={16} />}
          {sharing ? 'Parar' : 'Iniciar'}
        </button>
        <button
          type="button"
          className="leave-btn"
          data-testid="leave-button"
          title="Sair da sala"
          aria-label="Sair da sala"
          onClick={onLeave}
        >
          <IconPhoneHangup size={18} />
        </button>
      </div>
    </footer>
  )
}
