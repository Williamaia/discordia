import { IconExpand, IconScreen, IconScreenOff } from '../Icons'

interface StreamControlsProps {
  roomName: string
  sharing: boolean
  onRoomNameChange: (name: string) => void
  onToggleShare: () => void
  onFullscreen: () => void
}

export function StreamControls({
  roomName,
  sharing,
  onRoomNameChange,
  onToggleShare,
  onFullscreen,
}: StreamControlsProps) {
  return (
    <footer className="stream-controls" data-testid="controls">
      <div className="controls-status">
        <input
          className="room-name-input"
          data-testid="channel-name-input"
          value={roomName}
          maxLength={48}
          aria-label="Nome da sala"
          onChange={(e) => onRoomNameChange(e.target.value)}
        />
      </div>

      <div className="controls-actions">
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
      </div>
    </footer>
  )
}
