export interface Participant {
  userId: string
  name: string
  micEnabled: boolean
  sharingScreen: boolean
  avatarUrl?: string | null
  speaking?: boolean
}

export interface IceServerConfig {
  urls: string | string[]
  username?: string
  credential?: string
}

export interface IceConfigResponse {
  iceServers: IceServerConfig[]
}

export type SignalType =
  | 'JOIN'
  | 'JOINED'
  | 'LEAVE'
  | 'USER_JOINED'
  | 'USER_LEFT'
  | 'OFFER'
  | 'ANSWER'
  | 'ICE_CANDIDATE'
  | 'MIC_STATE'
  | 'SCREEN_SHARE_START'
  | 'SCREEN_SHARE_STOP'
  | 'SCREEN_SHARE_STARTED'
  | 'SCREEN_SHARE_STOPPED'
  | 'SET_CHANNEL_NAME'
  | 'CHANNEL_NAME_UPDATED'
  | 'AVATAR_UPDATED'
  | 'PLAY_SOUND'
  | 'SOUND_PLAYED'
  | 'PING'
  | 'PONG'
  | 'ERROR'

export interface SignalMessage {
  type: SignalType
  userId?: string
  targetUserId?: string
  name?: string
  token?: string
  micEnabled?: boolean
  sharingScreen?: boolean
  sdp?: string
  candidate?: RTCIceCandidateInit
  message?: string
  participantCount?: number
  maxUsers?: number
  screenSharerId?: string | null
  channelName?: string
  avatarUrl?: string | null
  participants?: Participant[]
  participant?: Participant
  livekitUrl?: string
  livekitToken?: string
  soundId?: string
}
