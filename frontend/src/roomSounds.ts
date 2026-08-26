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

const cache = new Map<RoomSoundId, HTMLAudioElement>()

export function playRoomSound(id: RoomSoundId): void {
  const url = SOUND_URLS[id]
  const master = cache.get(id)
  const audio =
    master && typeof master.cloneNode === 'function'
      ? (master.cloneNode(true) as HTMLAudioElement)
      : new Audio(url)
  audio.volume = SOUND_VOLUME
  if (!audio.src) audio.src = url
  void audio.play().catch(() => {
    // Autoplay can fail before the join click; that gesture covers later plays.
  })
}

export function preloadRoomSounds(): void {
  for (const [id, url] of Object.entries(SOUND_URLS) as [RoomSoundId, string][]) {
    if (cache.has(id)) continue
    const audio = new Audio(url)
    audio.preload = 'auto'
    audio.load?.()
    cache.set(id, audio)
  }
}
