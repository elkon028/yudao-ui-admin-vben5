import { defineStore } from 'pinia'

export interface LocalType {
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
}

export interface ConfigType {
  useAudio: boolean
  useVideo: boolean
  useMirror: boolean

  videoFps: number

  audioDeviceId: string
  videoDeviceId: string
  speakerDeviceId: string
}

export const useWebRTCStore = defineStore(
  'WebRTCStore',
  () => {
    const config = reactive({
      useAudio: false,
      useVideo: false,
      useMirror: true,

      videoFps: 30,
      audioDeviceId: '',
      videoDeviceId: '',
      speakerDeviceId: '',
    })

    const local = reactive<LocalType>({
      useScreen: false,

      videoElem: null,
      videoStream: null,

      audioElem: null,
      audioStream: null,
      audioVolume: 0,

      isAudioAllowed: false,
      isVideoAllowed: false,
      speakerDisabled: false,

      isEnumerateAudioDevices: false,
      isEnumerateVideoDevices: false,

      audioDevices: [],
      videoDevices: [],
      speakerDevices: [],
    })

    const peers = reactive({})

    return {
      peers,
      local,
      config,
    }
  },
  {
    persist: {
      key: 'webrtc',
      storage: localStorage,
      pick: ['config'],
    },
  },
)
