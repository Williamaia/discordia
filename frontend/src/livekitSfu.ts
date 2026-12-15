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
  private remoteStreams = new Map<string, MediaStream>()

  constructor(
    private readonly callbacks: {
      onRemoteStream: (userId: string, stream: MediaStream) => void
      onRemoteStreamRemoved: (userId: string) => void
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
      this.dropTrack(track, participant)
    })
    room.on(RoomEvent.ParticipantDisconnected, (participant) => {
      this.remoteStreams.delete(participant.identity)
      this.callbacks.onRemoteStreamRemoved(participant.identity)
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

  private isScreenShareTrack(track: RemoteTrack): boolean {
    return (
      track.source === Track.Source.ScreenShare ||
      track.source === Track.Source.ScreenShareAudio
    )
  }

  private deliver(track: RemoteTrack, participant: RemoteParticipant): void {
    if (!this.isScreenShareTrack(track)) return
    const media = track.mediaStreamTrack
    if (!media || media.readyState === 'ended') return

    let stream = this.remoteStreams.get(participant.identity)
    if (!stream) {
      stream = new MediaStream()
      this.remoteStreams.set(participant.identity, stream)
    }
    if (!stream.getTracks().some((existing) => existing.id === media.id)) {
      stream.addTrack(media)
    }
    this.callbacks.onRemoteStream(participant.identity, stream)
  }

  private dropTrack(track: RemoteTrack, participant: RemoteParticipant): void {
    const stream = this.remoteStreams.get(participant.identity)
    if (stream && track.mediaStreamTrack) {
      stream.removeTrack(track.mediaStreamTrack)
    }
    if (track.source === Track.Source.ScreenShare) {
      this.remoteStreams.delete(participant.identity)
      this.callbacks.onRemoteStreamRemoved(participant.identity)
    }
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
      this.screenPublications.push(audioPub.track as LocalTrack)
    }

    logWebrtc('LiveKit tela publicada (um encode)', {
      quality: `${preset.width}x${preset.height}`,
      maxBitrate: preset.maxBitrate,
      hasAudio: Boolean(audio),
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
    this.remoteStreams.clear()
    if (!room) return
    await room.disconnect(true)
  }
}
