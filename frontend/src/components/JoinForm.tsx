import { useState, type FormEvent } from 'react'

interface JoinFormProps {
  onJoin: (name: string, token: string) => void
  error: string | null
  connecting: boolean
}

export function JoinForm({ onJoin, error, connecting }: JoinFormProps) {
  const [name, setName] = useState('')
  const [token, setToken] = useState('')

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!name.trim() || !token.trim() || connecting) return
    onJoin(name.trim(), token.trim())
  }

  return (
    <div className="join-shell">
      <div className="join-backdrop" aria-hidden />
      <form className="join-card" onSubmit={handleSubmit} data-testid="join-form">
        <div className="join-brand">
          <img src="/logo-mark.png" alt="" className="join-logo-mark" />
          <h1 className="join-wordmark">
            Disc<span className="accent-o">ó</span>rdia
          </h1>
        </div>

        <h2 className="join-heading">Entrar na sala</h2>
        <p className="join-subtitle">Voz e tela em tempo real — sem cadastro.</p>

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

        <label className="field">
          <span>Token de acesso</span>
          <input
            data-testid="token-input"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            autoComplete="off"
            placeholder="Cole o token aqui"
            required
          />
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
