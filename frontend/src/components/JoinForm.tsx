import { useState, type FormEvent } from 'react'
import {
  clearCredentials,
  loadCredentials,
  saveCredentials,
} from '../credentials'
import { THEMES, applyTheme, loadTheme, saveTheme, type ThemeId } from '../theme'
import { Logo } from './Logo/Logo'

interface JoinFormProps {
  onJoin: (name: string, token: string) => void
  error: string | null
  connecting: boolean
}

const saved = loadCredentials()

export function JoinForm({ onJoin, error, connecting }: JoinFormProps) {
  const [name, setName] = useState(saved?.name ?? '')
  const [token, setToken] = useState(saved?.token ?? '')
  const [remember, setRemember] = useState(saved?.remember ?? true)
  const [showToken, setShowToken] = useState(false)
  const [theme, setTheme] = useState<ThemeId>(loadTheme)

  function pickTheme(id: ThemeId) {
    saveTheme(id)
    applyTheme(id)
    setTheme(id)
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const trimmedName = name.trim()
    const trimmedToken = token.trim()
    if (!trimmedName || !trimmedToken || connecting) return

    if (remember) {
      saveCredentials(trimmedName, trimmedToken)
    } else {
      clearCredentials()
    }

    onJoin(trimmedName, trimmedToken)
  }

  return (
    <div className="join-shell">
      <form className="join-card" onSubmit={handleSubmit} data-testid="join-form">
        <div className="join-brand">
          <Logo variant="horizontal" titleAs="h1" showMark={false} />
        </div>

        <label className="field">
          <span>Nome de exibição</span>
          <input
            data-testid="name-input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={32}
            autoComplete="nickname"
            placeholder="Como você quer aparecer"
            required
          />
        </label>

        <div className="field">
          <span id="token-label">Token de acesso</span>
          <div className="token-field">
            <input
              id="join-token"
              data-testid="token-input"
              type={showToken ? 'text' : 'password'}
              value={token}
              onChange={(e) => setToken(e.target.value)}
              autoComplete="off"
              placeholder="Cole o token aqui"
              aria-labelledby="token-label"
              required
            />
            <button
              type="button"
              className="token-visibility"
              data-testid="token-visibility"
              aria-pressed={showToken}
              aria-label={showToken ? 'Ocultar token' : 'Mostrar token'}
              onClick={() => setShowToken((visible) => !visible)}
            >
              {showToken ? 'Ocultar' : 'Mostrar'}
            </button>
          </div>
        </div>

        <div className="field">
          <span id="theme-label">Tema</span>
          <div className="theme-picker" data-testid="theme-picker" role="group" aria-labelledby="theme-label">
            {THEMES.map((option) => (
              <button
                key={option.id}
                type="button"
                className={`theme-swatch${theme === option.id ? ' is-active' : ''}`}
                data-testid={`theme-${option.id}`}
                aria-pressed={theme === option.id}
                aria-label={option.label}
                onClick={() => pickTheme(option.id)}
              >
                <span className="theme-dots" aria-hidden>
                  <span className="theme-dot" style={{ background: option.accent }} />
                  <span className="theme-dot" style={{ background: option.accent2 }} />
                </span>
                {option.label}
              </button>
            ))}
          </div>
        </div>

        <label className="remember-row">
          <input
            type="checkbox"
            data-testid="remember-checkbox"
            checked={remember}
            onChange={(e) => setRemember(e.target.checked)}
          />
          <span>Lembrar nome e token neste navegador</span>
        </label>

        {error && (
          <p className="error-banner" role="alert" data-testid="join-error">
            {error}
          </p>
        )}

        <button type="submit" className="btn primary" disabled={connecting} data-testid="join-button">
          {connecting ? 'Conectando…' : 'Entrar'}
        </button>
      </form>
    </div>
  )
}
