import type { types } from 'mediasoup-client'

import { client, store } from './'
import { mediaType } from './constants'
import { sound } from './utils'

export class ConsumerManager {
  consumers: Map<string, types.Consumer> = new Map()

  async consume(producerId: string, peerName: string, peerInfo: KeyValue, type: string) {
    try {
      const { consumer, stream, kind } = await this.getConsumeStream(producerId, peerInfo.peerId, type)

      console.log(`CONSUMER MEDIA TYPE ----> ${type}`, { peerName, stream, kind })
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
        this.removeConsumer(consumer.id, consumer.kind)
      })

      consumer.on('transportclose', () => {
        console.log('Consumer transport close', { id: consumer.id, type })
        this.removeConsumer(consumer.id, consumer.kind)
      })

      this.handleConsumer(consumer.id, type, stream, peerInfo)

      // if (kind === 'video' && isParticipantsListOpen) {
      //   await getRoomParticipants()
      // }
    } catch (error) {
      console.error('Error in consume', error)
    }
  }

  async getConsumeStream(producerId: string, peerId: string, type: string) {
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

  async handleConsumer(id: string, type: string, stream: MediaStream, peerInfo: KeyValue) {
    console.log('PEER-INFO', peerInfo)

    // const istream = await client.attachMediaStream(id, type, stream, 'Consumer')

    if (!store.remoted[id]) {
      store.remoted[id] = {}
    }
    store.remoted[id] = peerInfo

    switch (type) {
      case mediaType.audio: {
        store.remoted[id].audioStream = stream
        break
      }
      case mediaType.screen: {
        store.remoted[id].videoStream = stream
        sound('joined')
        break
      }
      case mediaType.video: {
        store.remoted[id].videoStream = stream
        sound('joined')
        break
      }
      default: {
        break
      }
    }
  }

  removeConsumer(consumerId: string, consumerKind: string) {
    console.log('Remove consumer', { consumerId, consumerKind })
    store.remoted[consumerId]?.videoStream?.getTracks().forEach((track) => {
      track.stop()
    })
    store.remoted[consumerId]?.audioStream?.getTracks().forEach((track) => {
      track.stop()
    })
    delete store.remoted[consumerId]
    this.consumers.get(consumerId)?.close()
    this.consumers.delete(consumerId)
    sound('left')
  }
}
