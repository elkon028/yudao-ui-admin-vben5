import { defineStore } from 'pinia'

export type LocalType = {
  roomId: string
  peerId: string
  peerName: string
  peerHand: boolean

  // features
  useScreen: boolean
  useMirror: boolean
  isAudioAllowed: boolean
  isVideoAllowed: boolean
  speakerDisabled: boolean

  isScreenAllowed: boolean
  isRecording: boolean
  isPresenter: boolean
  isVideoPrivacyActive: boolean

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

export type remotedType = {
  id?: string
  peerAudio?: boolean
  peerHand?: boolean
  peerName?: string
  peerPresenter?: boolean
  peerRecording?: boolean
  peerScreen?: boolean
  peerVideo?: boolean
  peerVideoPrivacy?: boolean
  videoStream?: MediaStream
  audioStream?: MediaStream
}

export type PeerType = {
  id?: string
  peerName?: string
  peerAudio?: boolean
  peerHand?: boolean
  peerPresenter?: boolean
  peerRecording?: boolean
  peerScreen?: boolean
  peerVideo?: boolean
  peerVideoPrivacy?: boolean
  videoStream?: MediaStream
  audioStream?: MediaStream
  audioVolume?: number
}

export type MediaDeviceType = {
  audio: MediaDeviceInfo[]
  video: MediaDeviceInfo[]
  speaker: MediaDeviceInfo[]

  isEnumerateAudio: boolean
  isEnumerateVideo: boolean
}

export const useWebRTCStore = defineStore(
  'WebRTCStore',
  () => {
    const moderator = reactive({
      video_start_privacy: false,
      audio_start_muted: false,
      video_start_hidden: false,
      audio_cant_unmute: false,
      video_cant_unhide: false,
      screen_cant_share: false,
      chat_cant_privately: false,
      chat_cant_chatgpt: false,
    })

    const local = reactive<LocalType>({
      roomId: '',
      peerId: '',
      peerName: '',
      peerHand: false,
      // features
      useScreen: false,
      useMirror: false,

      isAudioAllowed: false,
      isVideoAllowed: false,
      isScreenAllowed: false,

      isRecording: false,
      isPresenter: false,
      isVideoPrivacyActive: false,

      // local deviceId
      audioDeviceId: '',
      videoDeviceId: '',
      speakerDeviceId: '',
      speakerDisabled: false,

      // video stream config
      videoFps: 30, // 帧率 5 | 15 | 30 | 60
      videoQuality: 'hd', // 'qvga' | 'vga' | 'hd' | 'fhd' | '2k' | '4k' | '6k' | '8k'

      // screen stream config
      screenFps: 30, // 帧率 5 | 15 | 30 | 60
      screenQuality: 'fhd', // 'hd' |'fhd' |'2k' |'4k' |'6k' |'8k'

      // audio config
      autoGainControl: false, // 自动增益控制
      echoCancellation: false, // 回声消除
      noiseSuppression: false, // 降噪
      sampleRate: 48_000, // 采样率 44100 | 48000
      sampleSize: 16, // 采样位数 32 | 16
      channelCount: 2, // 声道数 1 | 2
      micLatencyRange: 50, // 延迟 10 - 1000
      micVolumeRange: 100, // 音量 1 - 100

      audioVolume: 0,
    })

    const mediaDevice = reactive<MediaDeviceType>({
      audio: [],
      video: [],
      speaker: [],

      isEnumerateAudio: false,
      isEnumerateVideo: false,
    })

    const remoted = reactive<Record<string, remotedType>>({})
    const peers = reactive<Record<string, PeerType>>({})

    const localStream = reactive({
      video: new MediaStream(),
      audio: new MediaStream(),
    })

    const isPresenter = ref(false)

    return {
      local,
      peers,
      remoted,
      mediaDevice,
      localStream,
      moderator,
      isPresenter,
    }
  },
  {
    persist: {
      key: 'webrtc',
      storage: localStorage,
      pick: ['local', 'moderator'],
    },
  },
)
