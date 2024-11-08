import hark from 'hark'

import { store } from './'
import { sound } from './utils'

export const VIDEO_CONSTRAINS = {
  qvga: { width: { ideal: 320 }, height: { ideal: 240 } },
  vga: { width: { ideal: 640 }, height: { ideal: 480 } },
  hd: { width: { ideal: 1280 }, height: { ideal: 720 } },
}

export class PresetManager {
  harker: hark.Harker | null = null
  audioVolume: number = 0

  async init() {
    console.log('04.5 ----> Init local preset')
    store.localStream.video = new MediaStream()
    store.localStream.audio = new MediaStream()

    if (store.local.isVideoAllowed) await this.initVideo()
    if (store.local.isAudioAllowed) await this.initAudio()
  }

  async initVideo() {
    if (store.local.isVideoAllowed) {
      await this.changeCamera(store.local.videoDeviceId)
    } else {
      this.stopTracks(store.localStream.video)
    }
  }

  async initAudio() {
    console.info('04.6 ----> The preset mode does not enable audio stream')
  }

  async stopTracks(stream: MediaStream | null) {
    stream?.getTracks().forEach((track) => {
      track.stop()
    })
  }

  toggleCameraMirror() {
    store.local.useMirror = !store.local.useMirror
  }

  async changeCamera(deviceId: string) {
    await this.stopTracks(store.localStream.video)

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
        store.localStream.video = stream
        console.log('04.6 ----> Success attached init video stream', stream.getVideoTracks()[0]!.getSettings())
      })
      .catch((error) => {
        console.error('[Error] init video', error)
      })
  }

  toggleVideo() {
    store.local.isVideoAllowed = !store.local.isVideoAllowed
    this.initVideo()
    sound(store.local.isVideoAllowed ? 'joined' : 'left')
  }

  toggleAudio() {
    store.local.isAudioAllowed = !store.local.isAudioAllowed
    this.initAudio()
    sound(store.local.isAudioAllowed ? 'joined' : 'left')
  }

  async toggleScreenSharing() {
    await this.stopTracks(store.localStream.video)
    store.local.useScreen = !store.local.useScreen
    if (store.local.useScreen) {
      const frameRate = { ideal: store.local.videoFps }
      await navigator.mediaDevices
        .getDisplayMedia({ audio: true, video: { frameRate } })
        .then((screenStream) => {
          store.local.useMirror = false
          store.localStream.video = screenStream
          screenStream.getTracks()[0]!.onended = () => {
            store.local.useMirror = true
            store.local.useScreen = false
            this.initVideo()
          }
          console.log('04.6 ----> Success attached init screen video stream', screenStream)
        })
        .catch((error) => {
          console.error('[Error] toggleScreenSharing', error)
          store.local.useScreen = false
          this.initVideo()
        })
    } else {
      this.initVideo()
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
