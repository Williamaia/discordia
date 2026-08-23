import type { Participant } from '../types'
import { IconMicOff } from './Icons'

interface ParticipantListProps {
  participants: Participant[]
  localUserId: string | null
  speakingIds: Set<string>
  onAvatarPick?: (userId: string, file: File) => void
}

function avatarColor(name: string): string {
  let hash = 0
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash)
  }
  const palette = ['#5865f2', '#57f287', '#fee75c', '#eb459e', '#ed4245', '#3ba55d', '#faa61a']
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

function statusLabel(p: Participant, isLocal: boolean): string {
  if (p.sharingScreen) return 'Compartilhando tela'
  if (!p.micEnabled) return 'Silenciado'
  if (isLocal) return 'Você'
  return 'Online'
}

export function ParticipantList({
  participants,
  localUserId,
  speakingIds,
  onAvatarPick,
}: ParticipantListProps) {
  return (
    <aside className="participants-sidebar">
      <header className="participants-header">
        <h2>Participantes ({participants.length})</h2>
      </header>

      <ul className="participant-list" data-testid="participant-list">
        {participants.map((p) => {
          const isLocal = p.userId === localUserId
          const speaking = speakingIds.has(p.userId) && p.micEnabled
          const editable = isLocal && !!onAvatarPick
          return (
            <li
              key={p.userId}
              className={`participant-row${speaking ? ' speaking' : ''}${!p.micEnabled ? ' muted' : ''}`}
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
                <span className="row-online-dot" aria-hidden />
              </button>

              <div className="row-meta">
                <div className="row-name-line">
                  <span className="participant-name">{p.name}</span>
                  {isLocal && <span className="row-you" title="Você">★</span>}
                  {p.sharingScreen && <span className="live-chip">AO VIVO</span>}
                </div>
                <span className="row-status">{statusLabel(p, isLocal)}</span>
              </div>

              {!p.micEnabled && (
                <span className="row-mute" title="Microfone desativado">
                  <IconMicOff size={16} />
                </span>
              )}
            </li>
          )
        })}
      </ul>
    </aside>
  )
}
