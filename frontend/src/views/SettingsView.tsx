import { loadCredentials, clearCredentials } from '../credentials'

interface SettingsViewProps {
  onLeave: () => void
}

export function SettingsView({ onLeave }: SettingsViewProps) {
  const remembered = Boolean(loadCredentials())

  return (
    <section className="panel-card" data-testid="settings-view">
      <h2>Configurações</h2>
      <p>Opções da aplicação e do compartilhamento de tela. A transmissão é sempre Full HD.</p>

      <dl className="settings-list">
        <div>
          <dt>Resolução</dt>
          <dd>1920 × 1080 (16:9), fixa</dd>
        </div>
        <div>
          <dt>Credenciais neste dispositivo</dt>
          <dd>{remembered ? 'Nome e token lembrados' : 'Nada salvo'}</dd>
        </div>
      </dl>

      <div className="settings-actions">
        {remembered && (
          <button type="button" className="btn ghost" onClick={() => clearCredentials()}>
            Esquecer nome e token
          </button>
        )}
        <button type="button" className="btn stop" data-testid="leave-button" onClick={onLeave}>
          Sair da sala
        </button>
      </div>
    </section>
  )
}
