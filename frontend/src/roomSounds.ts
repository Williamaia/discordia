export type RoomSoundId = 'join' | 'leave' | 'shareStart' | 'shareStop' | 'strima'
export type SoundboardId = 'strima'

export const SOUNDBOARD_COOLDOWN_MS = 2500

export function isSoundboardId(id: string | undefined): id is SoundboardId {
  return id === 'strima'
}

const SOUND_URLS: Record<RoomSoundId, string> = {
  join: '/sounds/join.mp3',
  leave: '/sounds/leave.mp3',
  shareStart: '/sounds/share-start.mp3',
  shareStop: '/sounds/share-stop.mp3',
  strima: '/sounds/strima.mp3',
}

/** Notification SFX stay audible even when the voice slider is low. */
const SOUND_VOLUME = 0.55

export function playRoomSound(id: RoomSoundId): void {
  const audio = new Audio(SOUND_URLS[id])
  audio.volume = SOUND_VOLUME
  void audio.play().catch(() => {
    // Autoplay can fail before the join click; that gesture covers later plays.
  })
}

export function preloadRoomSounds(): void {
  for (const url of Object.values(SOUND_URLS)) {
    const audio = new Audio()
    audio.preload = 'auto'
    audio.src = url
  }
}
