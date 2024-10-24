import { useWebRTCStore } from './store'

const store = useWebRTCStore()

/**
 * 媒体设备管理类
 *
 * @export
 * @class LocalDevice
 */
export class LocalDevice {
  sinkId: boolean = 'sinkId' in HTMLMediaElement.prototype

  async initEnumerateDevices() {
    console.log('01 ----> init Enumerate Devices')
    await this.initEnumerateVideoDevices()
    await this.initEnumerateAudioDevices()
  }

  async refreshAllDevices() {
    store.local.videoDevices = []
    store.local.audioDevices = []
    store.local.speakerDevices = []
    store.local.isEnumerateVideoDevices = false
    store.local.isEnumerateAudioDevices = false

    store.config.videoDeviceId = ''
    store.config.audioDeviceId = ''
    store.config.speakerDeviceId = ''
    await this.refreshVideoDevices()
    await this.refreshAudioDevices()
  }

  async refreshVideoDevices() {
    if (!store.local.isVideoAllowed) return
    await this.initEnumerateVideoDevices()
  }

  async refreshAudioDevices() {
    if (!store.local.isAudioAllowed) return
    await this.initEnumerateAudioDevices()
  }

  async initEnumerateVideoDevices() {
    // allow the video
    await navigator.mediaDevices
      .getUserMedia({ video: true })
      .then(async (stream) => {
        await this.enumerateVideoDevices(stream)
        store.local.isVideoAllowed = true
      })
      .catch(() => {
        store.local.isVideoAllowed = false
      })
  }

  async enumerateVideoDevices(stream: MediaStream) {
    console.log('02 ----> Get Video Devices')

    await navigator.mediaDevices
      .enumerateDevices()
      .then((devices) =>
        devices.forEach(async (device) => {
          if (device.kind === 'videoinput') {
            store.local.videoDevices.push(device)
            if (!store.config.videoDeviceId) {
              store.config.videoDeviceId = device.deviceId
            }
          }
        }),
      )
      .then(async () => {
        await this.stopTracks(stream)
        store.local.isEnumerateVideoDevices = true
      })
  }

  async initEnumerateAudioDevices() {
    // allow the audio
    await navigator.mediaDevices
      .getUserMedia({ audio: true })
      .then(async (stream) => {
        await this.enumerateAudioDevices(stream)
        store.local.isAudioAllowed = true
      })
      .catch(() => {
        store.local.isAudioAllowed = false
      })
  }

  async enumerateAudioDevices(stream: MediaStream) {
    console.log('03 ----> Get Audio Devices')

    await navigator.mediaDevices
      .enumerateDevices()
      .then((devices) =>
        devices.forEach(async (device) => {
          if (device.kind === 'audioinput') {
            store.local.audioDevices.push(device)
            if (!store.config.audioDeviceId) {
              store.config.audioDeviceId = device.deviceId
            }
          } else if (device.kind === 'audiooutput') {
            store.local.speakerDevices.push(device)
            if (!store.config.speakerDeviceId) {
              store.config.speakerDeviceId = device.deviceId
            }
          }
        }),
      )
      .then(async () => {
        await this.stopTracks(stream)
        store.local.isEnumerateAudioDevices = true
        store.local.speakerDisabled = !this.sinkId
      })
  }

  async stopTracks(stream: MediaStream) {
    stream?.getTracks().forEach((track) => {
      track.stop()
    })
  }
}
