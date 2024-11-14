export interface PeerType {
  id: string
  name: string
  isMe: boolean
  useHand: boolean
  useAudio: boolean
  useVideo: boolean
  useScreen: boolean
  useRecording: boolean

  isPresenter: boolean
}

export interface LocalType extends PeerType {
  roomId: string
  peerId: string

  useMirror: boolean

  speakerDisabled: boolean

  // local deviceId
  audioDeviceId: string
  videoDeviceId: string
  speakerDeviceId: string

  // video stream config
  videoFps: number
  videoQuality: string

  // screen stream config
  screenFps: number
  screenQuality: string

  // audio config
  autoGainControl: boolean
  echoCancellation: boolean
  noiseSuppression: boolean
  sampleRate: number
  sampleSize: number
  channelCount: number
  micLatencyRange: number
  micVolumeRange: number

  audioVolume: number
}

export interface RemotedType extends PeerType {
  audio?: MediaStream
  video?: MediaStream
}

export type MediaDeviceType = {
  audio: MediaDeviceInfo[]
  video: MediaDeviceInfo[]
  speaker: MediaDeviceInfo[]

  isEnumerateAudio: boolean
  isEnumerateVideo: boolean
}
