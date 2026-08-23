import type { Participant } from '../types'
import { IconMicOff, IconScreen, IconVoice } from './Icons'

interface ParticipantListProps {
  participants: Participant[]
  localUserId: string | null
  speakingIds: Set<string>
}

function avatarColor(name: string): string {
  let hash = 0
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash)
  }
  const palette = ['#5865f2', '#57f287', '#fee75c', '#eb459e', '#ed4245', '#3ba55d', '#faa61a']
  return palette[Math.abs(hash) % palette.length]
}

export function ParticipantList({ participants, localUserId, speakingIds }: ParticipantListProps) {
  return (
    <section className="voice-panel">
      <header className="voice-panel-header">
        <span className="voice-icon">
          <IconVoice />
        </span>
        <h2>Sala de voz</h2>
        <span className="voice-count">{participants.length}</span>
      </header>

      <ul className="participant-grid" data-testid="participant-list">
        {participants.map((p) => {
          const isLocal = p.userId === localUserId
          const speaking = speakingIds.has(p.userId) && p.micEnabled
          return (
            <li
              key={p.userId}
              className={`voice-tile${speaking ? ' speaking' : ''}${!p.micEnabled ? ' muted' : ''}`}
              data-testid={`participant-${p.userId}`}
            >
              <div
                className="voice-avatar"
                style={{ background: avatarColor(p.name) }}
                aria-hidden
              >
                {p.name.slice(0, 1).toUpperCase()}
                {!p.micEnabled && (
                  <span className="mic-badge muted-badge" title="Microfone desativado">
                    <IconMicOff size={11} />
                  </span>
                )}
                {p.sharingScreen && (
                  <span className="mic-badge share-badge" title="Compartilhando tela">
                    <IconScreen size={11} />
                  </span>
                )}
              </div>
              <div className="voice-meta">
                <span className="participant-name">
                  {p.name}
                  {isLocal ? ' (você)' : ''}
                </span>
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
