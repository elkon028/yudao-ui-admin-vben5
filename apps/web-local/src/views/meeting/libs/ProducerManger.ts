import hark from 'hark'

import { client, deviceManager, store } from './'
import { _EVENTS, mediaType } from './constants'
import { sound } from './utils'

export class ProducerManger {
  async produce(type: string, deviceId: string, swapCamera: boolean = false) {
    let mediaConstraints = {}
    const audio = mediaType.audio === type
    const screen = mediaType.screen === type

    switch (type) {
      case mediaType.audio: {
        store.local.isAudioAllowed = true
        mediaConstraints = deviceManager.getAudioConstraints(deviceId)
        break
      }
      case mediaType.screen: {
        mediaConstraints = deviceManager.getScreenConstraints()
        break
      }
      case mediaType.video: {
        store.local.isVideoAllowed = true
        swapCamera
          ? (mediaConstraints = deviceManager.getCameraConstraints())
          : (mediaConstraints = deviceManager.getVideoConstraints(deviceId))
        break
      }
      default: {
        return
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

      store.producers.set(type, producer)

      if (audio) {
        store.local.audioStream = stream
        await this.handleProducer(producer.id, type, stream)
        const harker = hark(stream, { play: false })
        harker.on('volume_change', (dBs: number, _threshold: number) => {
          let audioVolume = Math.round(10 ** (dBs / 85) * 10)
          if (audioVolume === 1) audioVolume = 0
          store.local.audioVolume = audioVolume
        })
      } else {
        store.local.videoStream = stream
        await this.handleProducer(producer.id, type, stream)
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
        this.closeProducer(type)
      })

      switch (type) {
        case mediaType.audio: {
          // this.setIsAudio(this.peerId, true)
          client.event(_EVENTS.startAudio)
          break
        }
        case mediaType.screen: {
          // this.setIsScreen(true)
          client.event(_EVENTS.startScreen)
          break
        }
        case mediaType.video: {
          // this.setIsVideo(true)
          client.event(_EVENTS.startVideo)
          break
        }
        default: {
          break
        }
      }

      sound('joined')
      return producer
    } catch (error) {
      console.error('Produce error:', error)

      if (!audio && !screen && store.config.videoQuality) {
        sound('alert')
      }
    }
  }

  async produceScreenAudio(stream: MediaStream) {
    try {
      if (store.producers.has(mediaType.audioTab)) {
        return console.warn(`Producer already exists for this type ${mediaType.audioTab}`)
      }

      const track = stream.getAudioTracks()[0]
      const params = { track, appData: { mediaType: mediaType.audio } }

      const producer = await client.producerTransport.produce(params)

      console.log('PRODUCER SCREEN AUDIO', producer)

      store.producers.set(mediaType.audioTab, producer)

      console.log('[produceScreenAudio] - PRODUCER LABEL', store.producers)

      await this.handleProducer(producer.id, mediaType.audio, stream)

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

  async handleProducer(id: string, type: string, stream: MediaStream) {
    console.log('Handle producer', { id, type, stream })
    switch (type) {
      case mediaType.audio: {
        return await client.attachMediaStream(id, type, stream, 'Producer')
      }
      case mediaType.screen: {
        return await client.attachMediaStream(id, type, stream, 'Producer')
      }
    }
  }

  closeProducer(type: string) {
    const producer = store.producers.get(type)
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
    store.producers.delete(type)

    if (type === mediaType.audio) {
      store.local.audioStream?.getTracks().forEach((track) => track.stop())
    } else {
      store.local.videoStream?.getTracks().forEach((track) => track.stop())
    }

    switch (type) {
      case mediaType.audio: {
        client.event(_EVENTS.stopAudio)
        break
      }
      case mediaType.screen: {
        client.event(_EVENTS.stopScreen)
        break
      }
      case mediaType.video: {
        client.event(_EVENTS.stopVideo)
        break
      }
      default: {
        break
      }
    }

    sound('left')
  }
}
