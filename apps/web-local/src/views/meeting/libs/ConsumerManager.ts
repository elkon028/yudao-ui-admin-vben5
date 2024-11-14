import type { types } from 'mediasoup-client'

import type { PeerType } from './'

import { client, store } from './'
import { mediaType } from './constants'
import { sound } from './utils'

export class ConsumerManager {
  consumers: Map<string, types.Consumer> = new Map()

  async consume(type: string, producerId: string, peerInfo: PeerType) {
    try {
      const { consumer, stream, kind } = await this.getConsumeStream(type, producerId, peerInfo.id)

      console.log(`CONSUMER MEDIA TYPE ----> ${type}`, { peerInfo, stream, kind })
      console.log('CONSUMER', consumer)

      this.consumers.set(consumer.id, consumer)

      // https://mediasoup.discourse.group/t/create-server-side-consumers-with-paused-true/244
      try {
        const response = await client.request('resumeConsumer', { consumerId: consumer.id })
        console.log('Consumer resumed', response)
      } catch (error) {
        console.error('Error resuming consumer', error)
      }

      consumer.on('trackended', () => {
        console.log('Consumer track end', { id: consumer.id, type })
        this.removeConsumer(peerInfo.id, consumer.id, consumer.kind)
      })

      consumer.on('transportclose', () => {
        console.log('Consumer transport close', { id: consumer.id, type })
        this.removeConsumer(peerInfo.id, consumer.id, consumer.kind)
      })

      this.handleConsumer(peerInfo, consumer.kind, stream)
    } catch (error) {
      console.error('Error in consume', error)
    }
  }

  async getConsumeStream(type: string, producerId: string, peerId: string) {
    const { rtpCapabilities } = client.device

    const data = await client.request('consume', {
      producerId,
      rtpCapabilities,
      consumerTransportId: client.consumerTransport.id,
    })

    console.log('getConsumeStream DATA', data)

    const { id, kind, rtpParameters } = data
    const streamId = peerId + (type === mediaType.screen ? '-screen-sharing' : '-mic-webcam')
    const consumer = await client.consumerTransport.consume({
      id,
      kind,
      streamId,
      producerId,
      rtpParameters,
    })

    const stream = new MediaStream()
    stream.addTrack(consumer.track)

    return { consumer, stream, kind }
  }

  async handleConsumer(peerInfo: PeerType, kind: 'audio' | 'video', stream: MediaStream) {
    console.log('PEER-INFO', peerInfo)
    const peerId = peerInfo.id

    if (!store.remoted[peerId]) {
      store.remoted[peerId] = { ...peerInfo }
    }

    store.remoted[peerId][kind] = stream

    sound('joined')
  }

  removeConsumer(peerId: string, consumerId: string, consumerKind: 'audio' | 'video') {
    console.log('Remove consumer', { consumerId, consumerKind })
    if (store.remoted[peerId]) {
      store.remoted[peerId][consumerKind]?.getTracks().forEach((track) => {
        track.stop()
      })
      store.remoted[peerId][consumerKind]?.getTracks().forEach((track) => {
        track.stop()
      })

      if (consumerKind === 'audio') {
        store.remoted[peerId].useAudio = false
      } else if (consumerKind === 'video') {
        store.remoted[peerId].useVideo = false
      }
    }
    this.consumers.get(consumerId)?.close()
    this.consumers.delete(consumerId)
    sound('left')
  }
}
