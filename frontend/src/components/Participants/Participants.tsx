import type { Participant } from '../../types'
import { IconCrown } from '../Icons'

interface ParticipantsProps {
  participants: Participant[]
  localUserId: string | null
  onAvatarPick?: (userId: string, file: File) => void
}

function avatarColor(name: string): string {
  let hash = 0
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash)
  }
  const palette = [
    'var(--vybe-purple)',
    'var(--vybe-neon)',
    'var(--vybe-stop)',
    'var(--vybe-lime)',
    'var(--ink-muted)',
    '#3dd6c6',
  ]
  return palette[Math.abs(hash) % palette.length]
}

function pickFile(onPick: (file: File) => void) {
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = 'image/jpeg,image/png,image/webp,image/gif'
  input.onchange = () => {
    const file = input.files?.[0]
    if (file) onPick(file)
  }
  input.click()
}

export function Participants({ participants, localUserId, onAvatarPick }: ParticipantsProps) {
  return (
    <section className="participants-panel" data-testid="participants-panel">
      <header className="participants-header">
        <h2>Na sala ({participants.length})</h2>
      </header>
      <ul className="participant-list" data-testid="participant-list">
        {participants.map((p) => {
          const isLocal = p.userId === localUserId
          const owner = p.sharingScreen
          const editable = isLocal && !!onAvatarPick
          return (
            <li
              key={p.userId}
              className={`participant-card${owner ? ' is-owner' : ''}`}
              data-testid={`participant-${p.userId}`}
            >
              <button
                type="button"
                className={`row-avatar${editable ? ' editable' : ''}`}
                style={p.avatarUrl ? undefined : { background: avatarColor(p.name) }}
                aria-label={editable ? 'Trocar avatar' : undefined}
                disabled={!editable}
                onClick={() => {
                  if (!editable || !onAvatarPick) return
                  pickFile((file) => onAvatarPick(p.userId, file))
                }}
              >
                {p.avatarUrl ? (
                  <img src={p.avatarUrl} alt="" className="row-avatar-img" />
                ) : (
                  p.name.slice(0, 1).toUpperCase()
                )}
              </button>
              <div className="row-meta">
                <div className="row-name-line">
                  <span className="participant-name">{p.name}</span>
                  {owner && (
                    <span className="owner-crown" title="Transmitindo">
                      <IconCrown />
                    </span>
                  )}
                  {isLocal && <span className="row-you">Você</span>}
                </div>
                <span className="row-status">
                  <span className="connection-dot is-on" aria-hidden />
                  Online
                </span>
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
