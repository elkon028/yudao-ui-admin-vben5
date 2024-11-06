import type { types } from 'mediasoup-client'

import { defineStore } from 'pinia'

export interface ConfigType {
  useAudio: boolean
  useVideo: boolean
  useMirror: boolean

  videoFps: number

  audioDeviceId: string
  videoDeviceId: string
  speakerDeviceId: string
}

export interface LocalType {
  peerName: string
  useScreen: boolean

  videoElem: HTMLVideoElement | null
  videoStream: MediaStream | null

  audioElem: HTMLAudioElement | null
  audioStream: MediaStream | null
  audioVolume: number

  isAudioAllowed: boolean
  isVideoAllowed: boolean
  speakerDisabled: boolean

  audioDevices: MediaDeviceInfo[]
  videoDevices: MediaDeviceInfo[]
  speakerDevices: MediaDeviceInfo[]

  isEnumerateAudioDevices: boolean
  isEnumerateVideoDevices: boolean

  isScreenAllowed: boolean
  isRecording: boolean
  isPresenter: boolean
  isVideoPrivacyActive: boolean
}

export const useWebRTCStore = defineStore(
  'WebRTCStore',
  () => {
    const config = reactive({
      useAudio: false,
      useVideo: false,
      useMirror: true,

      audioDeviceId: '',
      videoDeviceId: '',
      speakerDeviceId: '',

      videoFps: 30,
      videoQuality: 'hd', // 'qvga' | 'vga' | 'hd' | 'fhd' | '2k' | '4k' | '6k' | '8k'
      screenFps: 30,
      screenQuality: 'fhd', // 'hd' |'fhd' |'2k' |'4k' |'6k' |'8k'

      // audio
      autoGainControl: false, // 自动增益控制
      echoCancellation: false, // 回声消除
      noiseSuppression: false, // 降噪
      sampleRate: 48_000, // 采样率 44100 | 48000
      sampleSize: 16, // 采样位数 32 | 16
      channelCount: 2, // 声道数 1 | 2
      micLatencyRange: 50, // 延迟 10 - 1000
      micVolumeRange: 100, // 音量 1 - 100
    })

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
      peerName: '',

      useScreen: false,

      videoElem: null,
      videoStream: null,

      audioElem: null,
      audioStream: null,
      audioVolume: 0,

      isAudioAllowed: false,
      isVideoAllowed: false,
      speakerDisabled: false,

      audioDevices: [],
      videoDevices: [],
      speakerDevices: [],

      isEnumerateAudioDevices: false,
      isEnumerateVideoDevices: false,

      isScreenAllowed: false,
      isRecording: false,

      isPresenter: true,
      isVideoPrivacyActive: false,
    })

    // const producers = reactive<Record<string, Record<string, types.Producer>>>({
    //   audioType: {},
    //   videoType: {},
    //   cameraType: {},
    //   screenType: {},
    //   speakerType: {},
    //   audioTab: {},
    // })

    const remoteAudio = reactive<Record<string, MediaStream>>({})
    const remoteVideo = reactive<Record<string, MediaStream>>({})

    const producers = reactive<Map<string, types.Producer>>(new Map())

    return {
      producers,
      remoteAudio,
      remoteVideo,
      local,
      config,
      moderator,
    }
  },
  {
    persist: {
      key: 'webrtc',
      storage: localStorage,
      pick: ['config', 'moderator'],
    },
  },
)
