import {
  SCREEN_QUALITY_PRESETS,
  type ScreenQualityId,
} from '../screenQuality'
import { IconMic, IconMicOff, IconPhoneHangup, IconScreen, IconScreenOff } from './Icons'

interface ControlsProps {
  micEnabled: boolean
  sharingScreen: boolean
  screenQuality: ScreenQualityId
  onScreenQualityChange: (quality: ScreenQualityId) => void
  onToggleMic: () => void
  onToggleScreen: () => void
  onLeave: () => void
}

export function Controls({
  micEnabled,
  sharingScreen,
  screenQuality,
  onScreenQualityChange,
  onToggleMic,
  onToggleScreen,
  onLeave,
}: ControlsProps) {
  return (
    <div className="controls-bar" data-testid="controls">
      <div className="controls-cluster">
        <button
          type="button"
          className={`ctrl-btn${micEnabled ? '' : ' is-off'}`}
          onClick={onToggleMic}
          data-testid="mic-button"
          title={micEnabled ? 'Silenciar' : 'Ativar microfone'}
        >
          <span className="ctrl-icon">{micEnabled ? <IconMic /> : <IconMicOff />}</span>
          <span>{micEnabled ? 'Microfone' : 'Mutado'}</span>
        </button>

        <div className="share-group">
          <label className="quality-select" title="Qualidade do compartilhamento">
            <span className="sr-only">Qualidade</span>
            <select
              data-testid="quality-select"
              value={screenQuality}
              disabled={sharingScreen}
              onChange={(e) => onScreenQualityChange(e.target.value as ScreenQualityId)}
              aria-label="Qualidade do compartilhamento"
            >
              {SCREEN_QUALITY_PRESETS.map((preset) => (
                <option key={preset.id} value={preset.id}>
                  {preset.label}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            className={`ctrl-btn share-btn${sharingScreen ? ' is-on' : ''}`}
            onClick={onToggleScreen}
            data-testid="screen-button"
            title={sharingScreen ? 'Parar compartilhamento' : 'Compartilhar tela'}
          >
            <span className="ctrl-icon">
              {sharingScreen ? <IconScreenOff /> : <IconScreen />}
            </span>
            <span>{sharingScreen ? 'Parar tela' : 'Compartilhar'}</span>
          </button>
        </div>
      </div>

      <button
        type="button"
        className="ctrl-btn disconnect"
        onClick={onLeave}
        data-testid="leave-button"
        title="Sair da sala"
      >
        <span className="ctrl-icon">
          <IconPhoneHangup />
        </span>
        <span>Desconectar</span>
      </button>
    </div>
  )
}
