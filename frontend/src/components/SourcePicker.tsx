import { useEffect, useState } from 'react'
import { getDesktop, type DesktopCaptureSource } from '../desktop'

interface SourcePickerProps {
  onPick: (source: DesktopCaptureSource) => void
  onCancel: () => void
}

/** Desktop-only picker: our own list of games/windows instead of the browser dialog. */
export function SourcePicker({ onPick, onCancel }: SourcePickerProps) {
  const [sources, setSources] = useState<DesktopCaptureSource[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const desktop = getDesktop()
    if (!desktop) {
      setError('Seleção nativa disponível apenas no aplicativo desktop.')
      return
    }
    let active = true
    desktop
      .listSources()
      .then((list) => {
        if (active) setSources(list)
      })
      .catch(() => {
        if (active) setError('Não foi possível listar as janelas abertas.')
      })
    return () => {
      active = false
    }
  }, [])

  const windows = sources?.filter((s) => !s.isScreen) ?? []
  const screens = sources?.filter((s) => s.isScreen) ?? []

  return (
    <div className="picker-backdrop" role="dialog" aria-modal="true" aria-label="Escolher jogo">
      <div className="picker-card">
        <header className="picker-header">
          <h2>Compartilhar jogo</h2>
          <button type="button" className="linkish" onClick={onCancel}>
            Fechar
          </button>
        </header>

        {error && <p className="error-banner">{error}</p>}
        {!sources && !error && <p className="picker-loading">Procurando janelas abertas…</p>}

        {windows.length > 0 && (
          <section className="picker-section">
            <h3>Aplicativos e jogos</h3>
            <p className="picker-hint">
              Escolher o jogo transmite o som dele, e só dele — o áudio da conversa não é
              reenviado.
            </p>
            <div className="picker-grid" data-testid="picker-windows">
              {windows.map((source) => (
                <SourceTile key={source.id} source={source} onPick={onPick} />
              ))}
            </div>
          </section>
        )}

        {screens.length > 0 && (
          <section className="picker-section">
            <h3>Telas</h3>
            <p className="picker-hint">
              Use uma tela quando o jogo estiver em fullscreen exclusivo — nesse modo o Windows
              não permite capturar a janela do jogo. A tela vai sem som: para levar o áudio,
              escolha o jogo na lista acima (funciona mesmo em fullscreen).
            </p>
            <div className="picker-grid" data-testid="picker-screens">
              {screens.map((source) => (
                <SourceTile key={source.id} source={source} onPick={onPick} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  )
}

function SourceTile({
  source,
  onPick,
}: {
  source: DesktopCaptureSource
  onPick: (source: DesktopCaptureSource) => void
}) {
  return (
    <button type="button" className="picker-tile" onClick={() => onPick(source)}>
      {source.thumbnail ? (
        <img src={source.thumbnail} alt="" className="picker-thumb" />
      ) : (
        <span className="picker-thumb picker-thumb-empty" aria-hidden />
      )}
      <span className="picker-name">{source.name}</span>
    </button>
  )
}
