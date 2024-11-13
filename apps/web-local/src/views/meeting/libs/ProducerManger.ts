import type { types } from 'mediasoup-client'

import hark from 'hark'

import { client, deviceManager, store } from './'
import { mediaType } from './constants'
import { sound } from './utils'

export class ProducerManger {
  producers: Map<string, types.Producer> = new Map()

  async produce(type: string, deviceId: string, swapCamera: boolean = false) {
    let mediaConstraints = {}
    const audio = mediaType.audio === type
    const screen = mediaType.screen === type

    switch (type) {
      case mediaType.audio: {
        store.local.useAudio = true
        mediaConstraints = deviceManager.getAudioConstraints(deviceId)
        break
      }
      case mediaType.screen: {
        store.local.useScreen = true
        mediaConstraints = deviceManager.getScreenConstraints()
        break
      }
      case mediaType.video: {
        store.local.useVideo = true
        swapCamera
          ? (mediaConstraints = deviceManager.getCameraConstraints())
          : (mediaConstraints = deviceManager.getVideoConstraints(deviceId))
        break
      }
    }

    if (!client.device.canProduce('video') && !audio) {
      return console.error('Cannot produce video')
    }

    console.log(`Media constraints ${type}:`, mediaConstraints)

    let stream
    try {
      stream = screen
        ? await navigator.mediaDevices.getDisplayMedia(mediaConstraints)
        : await navigator.mediaDevices.getUserMedia(mediaConstraints)

      console.log('Supported Constraints', navigator.mediaDevices.getSupportedConstraints())

      const track = audio ? stream.getAudioTracks()[0] : stream.getVideoTracks()[0]

      console.log(`${type} settings ->`, track?.getSettings())

      const params: any = {
        track,
        appData: { mediaType: type },
        codecOptions: {},
        encodings: [],
      }

      if (audio) {
        console.log('AUDIO ENABLE OPUS')
        params.codecOptions = {
          opusStereo: true,
          opusDtx: true,
          opusFec: true,
          opusNack: true,
        }
      }

      if (!audio && !screen) {
        const { encodings, codec } = deviceManager.getWebCamEncoding()
        console.log('GET WEBCAM ENCODING', {
          encodings,
          codecs: codec,
        })
        params.encodings = encodings
        params.codecs = codec
        params.codecOptions = { videoGoogleStartBitrate: 1000 }
      }

      if (!audio && screen) {
        const { encodings, codec } = deviceManager.getScreenEncoding()
        console.log('GET SCREEN ENCODING', { encodings, codecs: codec })
        params.encodings = encodings
        params.codecs = codec
        params.codecOptions = { videoGoogleStartBitrate: 1000 }
      }

      console.log('PRODUCER TYPE AND PARAMS', { type, params })

      const producer = await client.producerTransport.produce(params)

      if (!producer) {
        throw new Error('Producer not found!')
      }

      console.log(`PRODUCER MEDIA TYPE ----> ${type}`)
      console.log('PRODUCER', producer)

      // if screen sharing produce the tab audio + microphone
      if (screen && stream.getAudioTracks()[0]) {
        this.produceScreenAudio(stream)
      }

      this.producers.set(type, producer)

      if (audio) {
        store.localStream.audio = stream
        const harker = hark(stream, { play: false })
        harker.on('volume_change', (dBs: number, _threshold: number) => {
          let audioVolume = Math.round(10 ** (dBs / 85) * 10)
          if (audioVolume === 1) audioVolume = 0
          store.local.audioVolume = audioVolume
        })
      } else {
        store.localStream.video = stream
      }

      producer.on('trackended', () => {
        console.log('Producer track ended', { id: producer.id, type })
        this.closeProducer(type)
      })

      producer.on('transportclose', () => {
        console.log('Producer transport close', { id: producer.id, type })
        this.closeProducer(type)
      })

      producer.on('@close', () => {
        console.log('Closing producer', { id: producer.id, type })
        // this.closeProducer(type)
      })

      sound('joined')
    } catch (error) {
      console.error('Produce error:', error)

      if (!audio && !screen && store.local.videoQuality) {
        sound('alert')
      }
    }
  }

  async produceScreenAudio(stream: MediaStream) {
    try {
      if (this.producers.has(mediaType.audioTab)) {
        return console.warn(`Producer already exists for this type ${mediaType.audioTab}`)
      }

      const track = stream.getAudioTracks()[0]
      const params = { track, appData: { mediaType: mediaType.audio } }

      const producer = await client.producerTransport.produce(params)

      console.log('PRODUCER SCREEN AUDIO', producer)

      this.producers.set(mediaType.audioTab, producer)

      console.log('[produceScreenAudio] - PRODUCER LABEL', this.producers)

      producer.on('trackended', () => {
        console.log('Producer Screen audio track ended', { id: producer.id })
        this.closeProducer(mediaType.audioTab)
      })

      producer.on('transportclose', () => {
        console.log('Producer Screen audio transport close', { id: producer.id })
        this.closeProducer(mediaType.audioTab)
      })

      producer.on('@close', () => {
        console.log('Closing Screen audio producer', { id: producer.id })
        this.closeProducer(mediaType.audioTab)
      })
    } catch (error) {
      console.error('Produce error:', error)
    }
  }

  async resumeProducer(type: string) {
    const producer = this.producers.get(type)
    if (!producer) {
      return console.warn(`There is no producer for this type ${type}`)
    }

    producer.resume()

    try {
      const response = await client.request('resumeProducer', { producerId: producer.id })
      console.log('Producer resumed', response)
    } catch (error) {
      console.error('Error resuming producer', error)
    }

    switch (type) {
      case mediaType.audio: {
        store.local.useAudio = true
        break
      }
      case mediaType.screen: {
        store.local.useScreen = true
        break
      }
      case mediaType.video: {
        store.local.useVideo = true
        break
      }
    }
  }

  async pauseProducer(type: string) {
    const producer = this.producers.get(type)
    if (!producer) {
      return console.warn(`There is no producer for this type ${type}`)
    }

    producer.pause()

    try {
      const response = await client.request('pauseProducer', { producerId: producer.id })
      console.log('Producer paused', response)
    } catch (error) {
      console.error('Error pausing producer', error)
    }

    switch (type) {
      case mediaType.audio: {
        store.local.useAudio = false
        break
      }
      case mediaType.screen: {
        store.local.useScreen = false
        break
      }
      case mediaType.video: {
        store.local.useVideo = false
        break
      }
    }
  }

  closeProducer(type: string) {
    const producer = this.producers.get(type)
    if (!producer) {
      return console.warn(`There is no producer for this type ${type}`)
    }

    const data = {
      type,
      status: false,
      producerId: producer.id,
      peerName: client.peerName,
    }

    console.log(`Close producer ${type}`, data)

    client.socket.emit('producerClosed', data)

    producer.close()
    this.producers.delete(type)

    switch (type) {
      case mediaType.audio: {
        store.local.useAudio = false
        store.localStream.audio?.getTracks().forEach((track) => track.stop())

        break
      }
      case mediaType.screen: {
        store.local.useScreen = false
        store.localStream.video?.getTracks().forEach((track) => track.stop())

        break
      }
      case mediaType.video: {
        store.local.useVideo = false
        store.localStream.video?.getTracks().forEach((track) => track.stop())

        break
      }
    }

    sound('left')
  }
}
