import { client, store } from '.'

/**
 * 媒体设备管理类
 *
 * @export
 * @class DeviceManager
 */
export class DeviceManager {
  sinkId: boolean = 'sinkId' in HTMLMediaElement.prototype

  // Encodings
  forceVP8: boolean = false // Force VP8 codec for webcam and screen sharing
  forceVP9: boolean = false // Force VP9 codec for webcam and screen sharing
  forceH264: boolean = false // Force H264 codec for webcam and screen sharing
  enableWebcamLayers: boolean = true // Enable simulcast or SVC for webcam
  enableSharingLayers: boolean = true // Enable simulcast or SVC for screen sharing
  numSimulcastStreamsWebcam: number = 3 // Number of streams for simulcast in webcam
  numSimulcastStreamsSharing: number = 1 // Number of streams for simulcast in screen sharing
  webcamScalabilityMode: string = 'L3T3' // Scalability Mode for webcam | 'L1T3' for VP8/H264 (in each simulcast encoding), 'L3T3_KEY' for VP9
  sharingScalabilityMode: string = 'L3T3' // Scalability Mode for screen sharing | 'L1T3' for VP8/H264 (in each simulcast encoding), 'L3T3' for VP9

  camera: string = 'user'
  camVideo: boolean | KeyValue = false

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

  // ==========================================

  getWebCamEncoding() {
    let encodings
    let codec

    console.log('WEBCAM ENCODING', {
      forceVP8: this.forceVP8,
      forceVP9: this.forceVP9,
      forceH264: this.forceH264,
      numSimulcastStreamsWebcam: this.numSimulcastStreamsWebcam,
      enableWebcamLayers: this.enableWebcamLayers,
      webcamScalabilityMode: this.webcamScalabilityMode,
    })

    if (this.forceVP8) {
      codec = client.device.rtpCapabilities.codecs?.find((c) => c.mimeType.toLowerCase() === 'video/vp8')
      if (!codec) throw new Error('Desired VP8 codec+configuration is not supported')
    } else if (this.forceH264) {
      codec = client.device.rtpCapabilities.codecs?.find((c) => c.mimeType.toLowerCase() === 'video/h264')
      if (!codec) throw new Error('Desired H264 codec+configuration is not supported')
    } else if (this.forceVP9) {
      codec = client.device.rtpCapabilities.codecs?.find((c) => c.mimeType.toLowerCase() === 'video/vp9')
      if (!codec) throw new Error('Desired VP9 codec+configuration is not supported')
    }

    if (this.enableWebcamLayers) {
      console.log('WEBCAM SIMULCAST/SVC ENABLED')

      const firstVideoCodec = client.device.rtpCapabilities.codecs?.find((c) => c.kind === 'video')
      console.log('WEBCAM ENCODING: first codec available', { firstVideoCodec })

      // If VP9 is the only available video codec then use SVC.
      if ((this.forceVP9 && codec) || firstVideoCodec?.mimeType.toLowerCase() === 'video/vp9') {
        console.log('WEBCAM ENCODING: VP9 with SVC')
        encodings = [
          {
            maxBitrate: 5_000_000,
            scalabilityMode: this.webcamScalabilityMode || 'L3T3_KEY',
          },
        ]
      } else {
        console.log('WEBCAM ENCODING: VP8 or H264 with simulcast')
        encodings = [
          {
            scaleResolutionDownBy: 1,
            maxBitrate: 5_000_000,
            scalabilityMode: this.webcamScalabilityMode || 'L1T3',
          },
        ]
        if (this.numSimulcastStreamsWebcam > 1) {
          encodings.unshift({
            scaleResolutionDownBy: 2,
            maxBitrate: 1_000_000,
            scalabilityMode: this.webcamScalabilityMode || 'L1T3',
          })
        }
        if (this.numSimulcastStreamsWebcam > 2) {
          encodings.unshift({
            scaleResolutionDownBy: 4,
            maxBitrate: 500_000,
            scalabilityMode: this.webcamScalabilityMode || 'L1T3',
          })
        }
      }
    }
    return { encodings, codec }
  }

  getScreenEncoding() {
    let encodings
    let codec

    console.log('SCREEN ENCODING', {
      forceVP8: this.forceVP8,
      forceVP9: this.forceVP9,
      forceH264: this.forceH264,
      numSimulcastStreamsSharing: this.numSimulcastStreamsSharing,
      enableSharingLayers: this.enableSharingLayers,
      sharingScalabilityMode: this.sharingScalabilityMode,
    })

    if (this.forceVP8) {
      codec = client.device.rtpCapabilities.codecs?.find((c) => c.mimeType.toLowerCase() === 'video/vp8')
      if (!codec) throw new Error('Desired VP8 codec+configuration is not supported')
    } else if (this.forceH264) {
      codec = client.device.rtpCapabilities.codecs?.find((c) => c.mimeType.toLowerCase() === 'video/h264')
      if (!codec) throw new Error('Desired H264 codec+configuration is not supported')
    } else if (this.forceVP9) {
      codec = client.device.rtpCapabilities.codecs?.find((c) => c.mimeType.toLowerCase() === 'video/vp9')
      if (!codec) throw new Error('Desired VP9 codec+configuration is not supported')
    }

    if (this.enableSharingLayers) {
      console.log('SCREEN SIMULCAST/SVC ENABLED')

      const firstVideoCodec = client.device.rtpCapabilities.codecs?.find((c) => c.kind === 'video')
      console.log('SCREEN ENCODING: first codec available', { firstVideoCodec })

      // If VP9 is the only available video codec then use SVC.
      if ((this.forceVP9 && codec) || firstVideoCodec?.mimeType.toLowerCase() === 'video/vp9') {
        console.log('SCREEN ENCODING: VP9 with SVC')
        encodings = [
          {
            maxBitrate: 5_000_000,
            scalabilityMode: this.sharingScalabilityMode || 'L3T3',
            dtx: true,
          },
        ]
      } else {
        console.log('SCREEN ENCODING: VP8 or H264 with simulcast.')
        encodings = [
          {
            scaleResolutionDownBy: 1,
            maxBitrate: 5_000_000,
            scalabilityMode: this.sharingScalabilityMode || 'L1T3',
            dtx: true,
          },
        ]
        if (this.numSimulcastStreamsSharing > 1) {
          encodings.unshift({
            scaleResolutionDownBy: 2,
            maxBitrate: 1_000_000,
            scalabilityMode: this.sharingScalabilityMode || 'L1T3',
            dtx: true,
          })
        }
        if (this.numSimulcastStreamsSharing > 2) {
          encodings.unshift({
            scaleResolutionDownBy: 4,
            maxBitrate: 500_000,
            scalabilityMode: this.sharingScalabilityMode || 'L1T3',
            dtx: true,
          })
        }
      }
    }
    return { encodings, codec }
  }

  getCameraConstraints() {
    this.camera = this.camera === 'user' ? 'environment' : 'user'
    this.camVideo = this.camera === 'user' ? true : { facingMode: { exact: this.camera } }
    return {
      audio: false,
      video: this.camVideo,
    }
  }

  getVideoConstraints(deviceId: string) {
    const frameRate = { ideal: store.config.videoFps || 30 }

    // Base constraints structure with dynamic values for resolution and frame rate
    const videoBaseConstraints = (width: number, height: number, exact = false) => ({
      audio: false,
      video: {
        width: exact ? { exact: width } : { ideal: width },
        height: exact ? { exact: height } : { ideal: height },
        deviceId,
        aspectRatio: 1.777, // 16:9 aspect ratio
        frameRate,
      },
    })

    const videoResolutionMap: Record<string, { exact: boolean; height: number; width: number }> = {
      qvga: { width: 320, height: 240, exact: true },
      vga: { width: 640, height: 480, exact: true },
      hd: { width: 1280, height: 720, exact: true },
      fhd: { width: 1920, height: 1080, exact: true },
      '2k': { width: 2560, height: 1440, exact: true },
      '4k': { width: 3840, height: 2160, exact: true },
      '6k': { width: 6144, height: 3456, exact: true },
      '8k': { width: 7680, height: 4320, exact: true },
    }

    let videoConstraints

    switch (store.config.videoQuality) {
      case 'default': {
        // Default ideal HD resolution
        videoConstraints = videoBaseConstraints(1280, 720)
        break
      }
      default: {
        // Ideal Full HD if no match found in the video resolution map
        const { width, height, exact } = videoResolutionMap[store.config.videoQuality] || {
          width: 1920,
          height: 1080,
        }
        videoConstraints = videoBaseConstraints(width, height, exact)
        break
      }
    }

    return videoConstraints
  }

  getAudioConstraints(deviceId: string) {
    let constraints: any = {
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        deviceId,
      },
      video: false,
    }
    if (client.isRulesActive && client.isPresenter) {
      constraints = {
        audio: {
          autoGainControl: store.config.autoGainControl,
          echoCancellation: store.config.echoCancellation,
          noiseSuppression: store.config.noiseSuppression,
          sampleRate: store.config.sampleRate,
          sampleSize: store.config.sampleSize,
          channelCount: store.config.channelCount,
          latency: store.config.micLatencyRange,
          volume: store.config.micVolumeRange / 100,
          deviceId,
        },
        video: false,
      }
    }
    return constraints
  }

  getScreenConstraints() {
    const frameRate = { ideal: store.config.screenFps || 30 }

    // Base constraints structure with dynamic values for resolution and frame rate
    const screenBaseConstraints = (width: number, height: number) => ({
      audio: true,
      video: {
        width: { ideal: width },
        height: { ideal: height },
        aspectRatio: 1.777, // 16:9 aspect ratio
        frameRate,
      },
    })

    const screenResolutionMap: Record<string, { height: number; width: number }> = {
      hd: { width: 1280, height: 720 },
      fhd: { width: 1920, height: 1080 },
      '2k': { width: 2560, height: 1440 },
      '4k': { width: 3840, height: 2160 },
      '6k': { width: 6144, height: 3456 },
      '8k': { width: 7680, height: 4320 },
    }

    // Default to Full HD if no match found in the screen resolution map
    const { width, height } = screenResolutionMap[store.config.screenQuality] || { width: 1920, height: 1080 }

    return screenBaseConstraints(width, height)
  }
}
