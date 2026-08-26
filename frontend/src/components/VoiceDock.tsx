import type { AudioInputDevice } from '../audioConstraints'
import {
  SCREEN_QUALITY_PRESETS,
  getScreenQuality,
  type ScreenQualityId,
} from '../screenQuality'
import {
  IconCurrency,
  IconDeaf,
  IconDeafOff,
  IconExpand,
  IconMic,
  IconMicOff,
  IconNoiseOff,
  IconNoiseOn,
  IconPhoneHangup,
  IconScreen,
  IconScreenOff,
  IconSignal,
} from './Icons'

interface VoiceDockProps {
  channelName: string
  micEnabled: boolean
  deafened: boolean
  noiseSuppression: boolean
  sharingScreen: boolean
  micAvailable: boolean
  audioInputs: AudioInputDevice[]
  audioInputId: string
  onAudioInputChange: (deviceId: string) => void
  screenQuality: ScreenQualityId
  outputVolume: number
  shareVolume: number
  hasShareAudio: boolean
  onToggleMic: () => void
  onToggleDeafen: () => void
  onToggleNoise: () => void
  onToggleScreen: () => void
  onScreenQualityChange: (quality: ScreenQualityId) => void
  onOutputVolumeChange: (volume: number) => void
  onShareVolumeChange: (volume: number) => void
  onFullscreen: () => void
  onLeave: () => void
  onPlayStrima: () => void
}

export function VoiceDock({
  channelName,
  micEnabled,
  deafened,
  noiseSuppression,
  sharingScreen,
  micAvailable,
  audioInputs,
  audioInputId,
  onAudioInputChange,
  screenQuality,
  outputVolume,
  shareVolume,
  hasShareAudio,
  onToggleMic,
  onToggleDeafen,
  onToggleNoise,
  onToggleScreen,
  onScreenQualityChange,
  onOutputVolumeChange,
  onShareVolumeChange,
  onFullscreen,
  onLeave,
  onPlayStrima,
}: VoiceDockProps) {
  const quality = getScreenQuality(screenQuality)

  return (
    <div className="voice-dock" data-testid="controls">
      <div className="dock-cluster dock-status">
        <span className="voice-signal" aria-hidden>
          <IconSignal size={16} />
        </span>
        <div className="voice-dock-status-text">
          <p className="voice-connected">Conectado</p>
          <p className="dock-path">
            {channelName} / DISCÓRDIA
          </p>
        </div>
      </div>

      <div className="dock-cluster dock-controls">
        <button
          type="button"
          className={`dock-round${sharingScreen ? ' is-on' : ''}`}
          onClick={onToggleScreen}
          title={
            sharingScreen
              ? 'Parar compartilhamento'
              : 'Compartilhar jogo/aplicativo (escolha a janela no seletor)'
          }
          aria-label={sharingScreen ? 'Parar compartilhamento' : 'Compartilhar jogo'}
          data-testid="screen-button"
        >
          {sharingScreen ? <IconScreenOff size={20} /> : <IconScreen size={20} />}
        </button>
        <button
          type="button"
          className={`dock-round${noiseSuppression ? '' : ' is-off'}`}
          onClick={onToggleNoise}
          title={noiseSuppression ? 'Supressão de ruído ativa' : 'Supressão de ruído desativada'}
          data-testid="noise-button"
        >
          {noiseSuppression ? <IconNoiseOn size={20} /> : <IconNoiseOff size={20} />}
        </button>
        <button
          type="button"
          className={`dock-round${micEnabled && !deafened ? '' : ' is-off'}`}
          onClick={onToggleMic}
          title={
            !micAvailable
              ? 'Sem microfone — clique para tentar conectar'
              : micEnabled
                ? 'Silenciar'
                : 'Ativar microfone'
          }
          data-testid="mic-button"
        >
          {micEnabled && !deafened ? <IconMic size={20} /> : <IconMicOff size={20} />}
        </button>
        <button
          type="button"
          className="dock-round dock-hangup"
          onClick={onLeave}
          title="Desconectar"
          data-testid="leave-button"
        >
          <IconPhoneHangup size={22} />
        </button>
        <button
          type="button"
          className={`dock-round${deafened ? ' is-off' : ''}`}
          onClick={onToggleDeafen}
          title={deafened ? 'Ativar áudio' : 'Ensurdecer'}
          data-testid="deafen-button"
        >
          {deafened ? <IconDeafOff size={20} /> : <IconDeaf size={20} />}
        </button>
        <button
          type="button"
          className="dock-round"
          onClick={onFullscreen}
          title="Tela cheia"
          data-testid="fullscreen-dock-button"
        >
          <IconExpand size={18} />
        </button>
        <button
          type="button"
          className="dock-round dock-strima"
          onClick={onPlayStrima}
          title="Strima aí vei"
          aria-label="Strima aí vei"
          data-testid="strima-button"
        >
          <IconCurrency size={18} />
        </button>
        <label className="dock-quality-pill" title="Entrada de áudio (microfone)">
          <select
            data-testid="audio-input-select"
            value={audioInputId}
            onChange={(e) => onAudioInputChange(e.target.value)}
            aria-label="Entrada de áudio"
          >
            <option value="">
              {micAvailable ? 'Entrada padrão' : 'Sem microfone (somente ouvir)'}
            </option>
            {audioInputs.map((device) => (
              <option key={device.deviceId} value={device.deviceId}>
                {device.label}
              </option>
            ))}
          </select>
        </label>
        <label className="dock-quality-pill" title="Qualidade do compartilhamento">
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
          <span className="sr-only">{quality.label}</span>
        </label>
      </div>

      <div className="dock-cluster dock-volume">
        <label className="dock-volume-group" title="Volume da voz">
          <span>Voz</span>
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(outputVolume * 100)}
            onChange={(e) => onOutputVolumeChange(Number(e.target.value) / 100)}
            aria-label="Volume da voz"
            data-testid="volume-slider"
          />
        </label>
        <label
          className={`dock-volume-group${hasShareAudio ? '' : ' is-dim'}`}
          title={hasShareAudio ? 'Volume do compartilhamento' : 'Sem áudio de tela no momento'}
        >
          <span>Tela</span>
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(shareVolume * 100)}
            disabled={!hasShareAudio}
            onChange={(e) => onShareVolumeChange(Number(e.target.value) / 100)}
            aria-label="Volume do compartilhamento"
            data-testid="share-volume-slider"
          />
        </label>
      </div>
    </div>
  )
}
