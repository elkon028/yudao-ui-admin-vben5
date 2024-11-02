import { Injectable, Logger } from '@nestjs/common'
import { types } from 'mediasoup'

@Injectable()
export class PeerService {
  private readonly logger = new Logger(`SFU-${PeerService.name}`)

  id: string
  peerInfo: KeyValue
  peerUUID: string
  peerName: string
  peerPresenter: boolean
  peerAudio: boolean
  peerVideo: boolean
  peerVideoPrivacy: boolean
  peerRecording: boolean
  peerHand: boolean
  transports: Map<string, types.WebRtcTransport>
  consumers: Map<string, types.Consumer>
  producers: Map<string, types.Producer>

  create(socketId: string, data: KeyValue) {
    const { peerInfo } = data

    const { peerUUID, peerName, peerPresenter, peerAudio, peerVideo, peerVideoPrivacy, peerRecording, peerHand } =
      peerInfo

    this.id = socketId
    this.peerInfo = peerInfo
    this.peerUUID = peerUUID
    this.peerName = peerName
    this.peerPresenter = peerPresenter
    this.peerAudio = peerAudio
    this.peerVideo = peerVideo
    this.peerVideoPrivacy = peerVideoPrivacy
    this.peerRecording = peerRecording
    this.peerHand = peerHand

    this.transports = new Map()
    this.consumers = new Map()
    this.producers = new Map()
    return this
  }

  // ####################################################
  // UPDATE PEER INFO
  // ####################################################

  updatePeerInfo(data: KeyValue) {
    this.logger.debug('Update peer info', data)
    switch (data.type) {
      case 'audio':
      case 'audioType': {
        this.peerInfo.peerAudio = data.status
        this.peerAudio = data.status
        break
      }
      case 'hand': {
        this.peerInfo.peerHand = data.status
        this.peerHand = data.status
        break
      }
      case 'presenter': {
        this.peerInfo.peerPresenter = data.status
        this.peerPresenter = data.status
        break
      }
      case 'privacy': {
        this.peerInfo.peerVideoPrivacy = data.status
        this.peerVideoPrivacy = data.status
        break
      }
      case 'recording': {
        this.peerInfo.peerRecording = data.status
        this.peerRecording = data.status
        break
      }
      case 'screen':
      case 'screenType': {
        this.peerInfo.peer_screen = data.status
        break
      }
      case 'video':
      case 'videoType': {
        this.peerInfo.peerVideo = data.status
        this.peerVideo = data.status
        if (data.status === false) {
          this.peerInfo.peerVideoPrivacy = data.status
          this.peerVideoPrivacy = data.status
        }
        break
      }
      default: {
        break
      }
    }
  }

  // ####################################################
  // TRANSPORT
  // ####################################################

  getTransports() {
    return structuredClone([...this.transports])
  }

  getTransport(transportId: string) {
    return this.transports.get(transportId)
  }

  delTransport(transportId: string) {
    this.transports.delete(transportId)
  }

  addTransport(transport: types.WebRtcTransport) {
    this.transports.set(transport.id, transport)
  }

  async connectTransport(transportId: string, dtlsParameters: types.DtlsParameters) {
    if (!this.transports.has(transportId)) {
      return false
    }

    await this.transports.get(transportId).connect({
      dtlsParameters,
    })

    return true
  }

  close() {
    this.transports.forEach((transport, transportId) => {
      transport.close()
      this.delTransport(transportId)
      this.logger.debug('Closed and deleted peer transport', {
        transportId: transport.id,
        transportClosed: transport.closed,
      })
    })

    const peerTransports = this.getTransports()
    const peerProducers = this.getProducers()
    const peerConsumers = this.getConsumers()

    this.logger.debug('CLOSE PEER - CHECK TRANSPORTS | PRODUCERS | CONSUMERS', {
      peer_id: this.id,
      peerName: this.peerName,
      peerTransports,
      peerProducers,
      peerConsumers,
    })
  }

  // ####################################################
  // PRODUCER
  // ####################################################

  getProducers() {
    return structuredClone([...this.producers])
  }

  getProducer(producerId: string) {
    return this.producers.get(producerId)
  }

  delProducer(producerId: string) {
    this.producers.delete(producerId)
  }

  async createProducer(
    producer_transport_id: string,
    producer_rtpParameters: types.RtpParameters,
    producer_kind: types.MediaKind,
    producer_type: string,
  ) {
    if (!this.transports.has(producer_transport_id)) return

    const producerTransport = this.transports.get(producer_transport_id)

    const producer = await producerTransport.produce({
      kind: producer_kind,
      rtpParameters: producer_rtpParameters,
    })

    const { id, appData, type, kind, rtpParameters } = producer

    appData.mediaType = producer_type

    this.producers.set(id, producer)

    if (['simulcast', 'svc'].includes(type) && rtpParameters.encodings && rtpParameters.encodings.length > 0) {
      const encoding = rtpParameters.encodings[0]
      if (encoding && encoding.scalabilityMode) {
        const spatialLayer = Number.parseInt(encoding.scalabilityMode.slice(1, 2)) // 1/2/3
        const temporalLayer = Number.parseInt(encoding.scalabilityMode.slice(3, 4)) // 1/2/3
        this.logger.debug(`Producer [${type}-${kind}] ----->`, {
          scalabilityMode: encoding.scalabilityMode,
          spatialLayer,
          temporalLayer,
        })
      }
    } else {
      this.logger.debug('Producer ----->', { type, kind })
    }

    producer.on('transportclose', () => {
      this.logger.debug('Producer "transportclose" event')
      this.closeProducer(id)
    })

    return producer
  }

  closeProducer(producerId: string) {
    if (!this.producers.has(producerId)) return

    const producer = this.getProducer(producerId)
    const { id, kind, type, appData } = producer

    try {
      producer.close()
    } catch (error: any) {
      this.logger.warn('Close Producer', error.message)
    }

    this.delProducer(producerId)

    this.logger.debug('Producer closed and deleted', {
      peerName: this.peerName,
      kind,
      type,
      appData,
      producerId: id,
      producer_closed: producer.closed,
    })
  }

  // ####################################################
  // CONSUMER
  // ####################################################

  getConsumers() {
    return structuredClone([...this.consumers])
  }

  getConsumer(consumerId: string) {
    return this.consumers.get(consumerId)
  }

  delConsumer(consumerId: string) {
    this.consumers.delete(consumerId)
  }

  async createConsumer(consumer_transport_id: string, producerId: string, rtpCapabilities: KeyValue) {
    if (!this.transports.has(consumer_transport_id)) return

    const consumerTransport = this.transports.get(consumer_transport_id)

    const consumer = await consumerTransport.consume({
      producerId,
      rtpCapabilities,
      enableRtx: true, // Enable NACK for OPUS.
      paused: true,
      ignoreDtx: true,
    })

    const { id, type, kind, rtpParameters, producerPaused } = consumer

    this.consumers.set(id, consumer)

    if (['simulcast', 'svc'].includes(type) && rtpParameters.encodings && rtpParameters.encodings.length > 0) {
      // simulcast - L1T3/L2T3/L3T3 | svc - L3T3
      const encoding = rtpParameters.encodings[0]
      if (encoding && encoding.scalabilityMode) {
        const spatialLayer = Number.parseInt(encoding.scalabilityMode.slice(1, 2)) // 1/2/3
        const temporalLayer = Number.parseInt(encoding.scalabilityMode.slice(3, 4)) // 1/2/3
        try {
          await consumer.setPreferredLayers({
            spatialLayer,
            temporalLayer,
          })
          this.logger.debug(`Consumer [${type}-${kind}] ----->`, {
            scalabilityMode: encoding.scalabilityMode,
            spatialLayer,
            temporalLayer,
          })
        } catch {}
      }
    } else {
      this.logger.debug('Consumer ----->', { type, kind })
    }

    consumer.on('transportclose', () => {
      this.logger.debug('Consumer "transportclose" event')
      this.removeConsumer(id)
    })

    return {
      consumer,
      params: {
        producerId,
        id,
        kind,
        rtpParameters,
        type,
        producerPaused,
      },
    }
  }

  removeConsumer(consumerId: string) {
    if (!this.consumers.has(consumerId)) return

    const consumer = this.getConsumer(consumerId)
    const { id, kind, type } = consumer

    try {
      consumer.close()
    } catch (error: any) {
      this.logger.warn('Close Consumer', error.message)
    }

    this.delConsumer(consumerId)

    this.logger.debug('Consumer closed and deleted', {
      peerName: this.peerName,
      kind,
      type,
      consumer_id: id,
      consumer_closed: consumer.closed,
    })
  }
}
