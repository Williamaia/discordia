import {
  Room,
  RoomEvent,
  Track,
  VideoPresets,
  type LocalTrack,
  type RemoteParticipant,
  type RemoteTrack,
} from 'livekit-client'
import type { ScreenQualityPreset } from './screenQuality'
import { logWebrtc } from './screenCapture'

export type LiveKitJoin = {
  url: string
  token: string
}

/**
 * One encode on the sharer, copies on the server. That is what lets 15–30
 * people watch 1080p without the game machine encoding a copy per viewer.
 */
export class LiveKitSfu {
  private room: Room | null = null
  private screenPublications: LocalTrack[] = []

  constructor(
    private readonly callbacks: {
      onRemoteStream: (userId: string, stream: MediaStream) => void
      onRemoteStreamRemoved: (userId: string) => void
      onSpeakingChange: (userId: string, speaking: boolean) => void
      onError: (message: string) => void
    },
  ) {}

  async connect(join: LiveKitJoin): Promise<void> {
    const room = new Room({
      adaptiveStream: true,
      dynacast: true,
      publishDefaults: {
        videoSimulcastLayers: [VideoPresets.h720, VideoPresets.h540],
        screenShareEncoding: {
          maxBitrate: 3_500_000,
          maxFramerate: 30,
        },
        screenShareSimulcastLayers: [VideoPresets.h1080, VideoPresets.h720],
      },
    })

    room.on(RoomEvent.TrackSubscribed, (track, _pub, participant) => {
      this.deliver(track, participant)
    })
    room.on(RoomEvent.TrackUnsubscribed, (track, _pub, participant) => {
      if (track.source === Track.Source.Microphone) {
        this.callbacks.onRemoteStreamRemoved(participant.identity)
      }
    })
    room.on(RoomEvent.ParticipantDisconnected, (participant) => {
      this.callbacks.onRemoteStreamRemoved(participant.identity)
    })
    room.on(RoomEvent.ActiveSpeakersChanged, (speakers) => {
      const active = new Set(speakers.map((s) => s.identity))
      if (room.localParticipant) {
        this.callbacks.onSpeakingChange('local', active.has(room.localParticipant.identity))
      }
      for (const participant of room.remoteParticipants.values()) {
        this.callbacks.onSpeakingChange(participant.identity, active.has(participant.identity))
      }
    })
    room.on(RoomEvent.Disconnected, () => {
      logWebrtc('LiveKit desconectado')
    })

    await room.connect(join.url, join.token)
    this.room = room
    logWebrtc('LiveKit conectado', { url: join.url, participants: room.remoteParticipants.size })

    for (const participant of room.remoteParticipants.values()) {
      for (const publication of participant.trackPublications.values()) {
        if (publication.track) this.deliver(publication.track, participant)
      }
    }
  }

  private deliver(track: RemoteTrack, participant: RemoteParticipant): void {
    const media = track.mediaStreamTrack
    if (!media || media.readyState === 'ended') return
    this.callbacks.onRemoteStream(participant.identity, new MediaStream([media]))
  }

  async publishMicrophone(track: MediaStreamTrack): Promise<void> {
    if (!this.room) return
    await this.unpublishSource(Track.Source.Microphone)
    await this.room.localParticipant.publishTrack(track, { source: Track.Source.Microphone })
    logWebrtc('LiveKit microfone publicado')
  }

  async replaceMicrophone(track: MediaStreamTrack): Promise<void> {
    if (!this.room) return
    const pub = this.room.localParticipant.getTrackPublication(Track.Source.Microphone)
    if (pub?.track && 'replaceTrack' in pub.track) {
      await pub.track.replaceTrack(track)
      return
    }
    await this.publishMicrophone(track)
  }

  setMicrophoneEnabled(enabled: boolean): void {
    const pub = this.room?.localParticipant.getTrackPublication(Track.Source.Microphone)
    const media = pub?.track?.mediaStreamTrack
    if (media) media.enabled = enabled
  }

  async publishScreen(stream: MediaStream, preset: ScreenQualityPreset): Promise<void> {
    if (!this.room) return
    await this.unpublishScreen()

    const video = stream.getVideoTracks()[0]
    if (!video) return

    const videoPub = await this.room.localParticipant.publishTrack(video, {
      source: Track.Source.ScreenShare,
      videoEncoding: {
        maxBitrate: preset.maxBitrate,
        maxFramerate: preset.frameRate,
      },
      simulcast: true,
    })
    this.screenPublications.push(videoPub.track as LocalTrack)

    const audio = stream.getAudioTracks()[0]
    if (audio) {
      const audioPub = await this.room.localParticipant.publishTrack(audio, {
        source: Track.Source.ScreenShareAudio,
      })
      if (audioPub.track) this.screenPublications.push(audioPub.track)
    }
    logWebrtc('LiveKit tela publicada (um encode)', {
      quality: `${preset.width}x${preset.height}`,
      maxBitrate: preset.maxBitrate,
    })
  }

  async unpublishScreen(): Promise<void> {
    if (!this.room) return
    await this.unpublishSource(Track.Source.ScreenShare)
    await this.unpublishSource(Track.Source.ScreenShareAudio)
    this.screenPublications = []
  }

  private async unpublishSource(source: Track.Source): Promise<void> {
    const pub = this.room?.localParticipant.getTrackPublication(source)
    if (!pub?.track) return
    await this.room!.localParticipant.unpublishTrack(pub.track)
  }

  async disconnect(): Promise<void> {
    const room = this.room
    this.room = null
    this.screenPublications = []
    if (!room) return
    await room.disconnect(true)
  }
}
