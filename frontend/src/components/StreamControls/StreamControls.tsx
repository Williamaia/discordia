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
        <div className="controls-group">
          <input
            className="room-name-input"
            data-testid="channel-name-input"
            value={roomName}
            maxLength={48}
            aria-label="Nome da sala"
            onChange={(e) => onRoomNameChange(e.target.value)}
          />
        </div>
        <div className="controls-group">
          <span className="dock-chip" data-testid="quality-fixed">
            1080p
          </span>
          <button
            type="button"
            className="dock-btn"
            data-testid="fullscreen-dock"
            title="Tela cheia"
            aria-label="Tela cheia"
            onClick={onFullscreen}
          >
            <IconExpand size={18} />
          </button>
          <button
            type="button"
            className="dock-btn"
            data-testid="screen-button"
            title={sharing ? 'Parar' : 'Iniciar'}
            aria-label={sharing ? 'Parar' : 'Iniciar'}
            onClick={onToggleShare}
          >
            {sharing ? <IconScreenOff size={18} /> : <IconScreen size={18} />}
          </button>
        </div>
        <div className="controls-group">
          <button
            type="button"
            className="dock-btn is-leave"
            data-testid="leave-button"
            title="Sair da sala"
            aria-label="Sair da sala"
            onClick={onLeave}
          >
            <IconPhoneHangup size={18} />
          </button>
        </div>
      </div>
    </footer>
  )
}
