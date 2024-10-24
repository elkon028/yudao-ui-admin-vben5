import DetectRTC from 'detectrtc'
import hark from 'hark'

import { useWebRTCStore } from './store'
import { isIpad, isTablet, sound } from './utils'

const store = useWebRTCStore()

export const VIDEO_CONSTRAINS = {
  qvga: { width: { ideal: 320 }, height: { ideal: 240 } },
  vga: { width: { ideal: 640 }, height: { ideal: 480 } },
  hd: { width: { ideal: 1280 }, height: { ideal: 720 } },
}

export class Preset {
  harker: hark.Harker | null = null
  audioVolume: number = 0
  isTabletDevice: boolean = isTablet(navigator.userAgent)
  isIPadDevice: boolean = isIpad(navigator.userAgent)

  async init(videoElem: HTMLVideoElement, audioElem: HTMLAudioElement) {
    store.local.videoElem = videoElem
    store.local.audioElem = audioElem
    await this.checkInitConfig()
  }

  async stopTracks(stream: MediaStream | null) {
    stream?.getTracks().forEach((track) => {
      track.stop()
    })
  }

  isDesktopDevice() {
    return !DetectRTC.isMobileDevice && !this.isTabletDevice && !this.isIPadDevice
  }

  toggleCameraMirror() {
    store.config.useMirror = !store.config.useMirror
  }

  async changeCamera(deviceId: string) {
    await this.stopTracks(store.local.videoStream)

    const videoConstraints = {
      audio: false,
      video: {
        width: { ideal: 1280 },
        height: { ideal: 720 },
        deviceId,
        aspectRatio: 1.777,
      },
    }
    await navigator.mediaDevices
      .getUserMedia(videoConstraints)
      .then((stream) => {
        store.local.videoElem!.srcObject = stream
        store.local.videoStream = stream
        console.log('04.6 ----> Success attached init video stream', stream.getVideoTracks()[0]!.getSettings())
      })
      .catch((error) => {
        console.error('[Error] init video', error)
      })
  }

  async checkInitConfig() {
    console.log('04.5 ----> Get init config')

    if (store.local.isVideoAllowed) await this.checkInitVideo(store.config.useVideo)
    if (store.local.isAudioAllowed) await this.checkInitAudio(store.config.useAudio)
  }

  toggleVideo() {
    store.config.useVideo = !store.config.useVideo
    this.checkInitVideo(store.config.useVideo)
    sound(store.config.useVideo ? 'joined' : 'left')
  }

  toggleAudio() {
    store.config.useAudio = !store.config.useAudio
    this.checkInitAudio(store.config.useAudio)
    sound(store.config.useAudio ? 'joined' : 'left')
  }

  async checkInitVideo(useVideo: boolean) {
    if (store.local.isVideoAllowed && useVideo) {
      await this.changeCamera(store.config.videoDeviceId)
    } else {
      this.stopTracks(store.local.videoStream)
    }
  }

  async checkInitAudio(useAudio: boolean) {
    console.info('04.6 ----> The preset mode does not enable audio stream', useAudio)
  }

  async toggleScreenSharing() {
    await this.stopTracks(store.local.videoStream)
    store.local.useScreen = !store.local.useScreen
    if (store.local.useScreen) {
      const frameRate = { ideal: store.config.videoFps }
      await navigator.mediaDevices
        .getDisplayMedia({ audio: true, video: { frameRate } })
        .then((screenStream) => {
          store.config.useMirror = false
          store.local.videoElem!.srcObject = screenStream
          store.local.videoStream = screenStream
          screenStream.getTracks()[0]!.onended = () => {
            store.config.useMirror = true
            store.local.useScreen = false
            this.checkInitVideo(store.config.useVideo)
          }
          console.log('04.6 ----> Success attached init screen video stream', screenStream)
        })
        .catch((error) => {
          console.error('[Error] toggleScreenSharing', error)
          store.local.useScreen = false
          this.checkInitVideo(store.config.useVideo)
        })
    } else {
      this.checkInitVideo(store.config.useVideo)
    }
  }

  async startHark(stream: MediaStream) {
    if (!stream.getAudioTracks()[0]) {
      console.error('Room.runHark() | given stream has no audio track')
    }

    this.harker = hark(stream, { play: false })

    this.harker.on('volume_change', (dBs: number, _threshold: number) => {
      // 从dBs（-100..0）转换为线性（0..1）的公式是: Math.pow(10, dBs / 20)
      // 但这不会产生视觉上有用的输出，所以让它稍微放大一点。
      // 此外，让它从0..1转换为0..10，并避免值1以最小化组件渲染。

      let audioVolume = Math.round(10 ** (dBs / 85) * 10)

      if (audioVolume === 1) audioVolume = 0

      this.audioVolume = audioVolume
    })
  }

  async stopHark() {
    if (this.harker) {
      this.harker.stop()
      this.harker = null
    }
  }
}
