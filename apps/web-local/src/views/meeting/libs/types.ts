export type LocalType = {
  roomId: string
  peerId: string
  name: string

  useMirror: boolean
  useHand: boolean
  useAudio: boolean
  useVideo: boolean
  useScreen: boolean
  useRecording: boolean
  isPresenter: boolean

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

export type RemotedType = {
  id?: string
  name?: string

  useHand?: boolean
  useAudio?: boolean
  useVideo?: boolean
  useScreen?: boolean
  useRecording?: boolean

  isPresenter?: boolean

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

export type PeerType = {
  id: string
  isMe: boolean
  name: string
  useHand: boolean
  useAudio: boolean
  useVideo: boolean
  useScreen: boolean
  useRecording: boolean

  isPresenter: boolean

  videoStream: MediaStream
  audioStream: MediaStream
  audioVolume: number
}
