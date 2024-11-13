import { Server, Socket } from 'socket.io'
import { Injectable, Logger } from '@nestjs/common'

import { ConfigService } from '@nestjs/config'
import { WorkerService } from './worker.service'
import { FetchService } from './fetch.service'
import { RtmpService } from './rtmp'
import { Room, RoomService } from './room'
import { Peer } from './peer'

import * as utils from '@/utils'
import { Reply } from '@/common'
import { WsException } from '@nestjs/websockets'

@Injectable()
export class WebrtcService {
  private readonly logger = new Logger(`SFU-${WebrtcService.name}`)

  private presenters: KeyValue = {}

  constructor(
    private readonly configService: ConfigService,
    private readonly workerService: WorkerService,
    private readonly fetchService: FetchService,
    private readonly rtmpService: RtmpService,
    private readonly roomService: RoomService,
  ) {}

  isPeerPresenter(roomId: string, peerId: string) {
    return this.roomService.checkOwner(roomId, peerId)
  }

  removeMeData(socket: Socket, room: Room, isPresenter: boolean) {
    const roomId = room && socket.roomId
    const peerCounts = room && room.getPeers().size > 0
    const data = {
      roomId,
      peerId: socket.id,
      peerCounts,
      isPresenter,
    }
    this.logger.debug('[REMOVE ME DATA]', data)
    return data
  }

  async createRoom(socket: Socket, server: Server) {
    if (this.roomService.hasRoom(socket)) {
      this.logger.debug('Room already exists', { roomId: socket.roomId, socketId: socket.id })
      return Reply.error('Room already exists', { roomId: socket.roomId })
    } else {
      this.logger.debug('Created room', { roomId: socket.roomId, socketId: socket.id })
      const worker = await this.workerService.getMediasoupWorker()
      this.roomService.roomList.set(socket.roomId, this.roomService.create(socket, worker, server))
      return Reply.success({ roomId: socket.roomId })
    }
  }

  async joinRoom(socket: Socket, data: KeyValue) {
    const room = this.roomService.getRoom(socket)
    if (!room) {
      return Reply.error('Room not found')
    }

    const userAuthConfig = this.configService.get('userAuth')
    const peerIp = utils.getSocketIp(socket)

    // Get peer Geo Location
    if (this.configService.get('IPLookup').enabled && peerIp) {
      data.peerGeo = await this.fetchService.getPeerGeoLocation(peerIp)
    }

    this.logger.debug('User joined', data)

    if (!utils.isValidRoomId(socket.roomId)) {
      this.logger.warn('[JoinRoom] - Invalid room name', socket.roomId)
      return Reply.error('Invalid room name')
    }

    const { peerName, peerId, osName, osVersion, browserName, browserVersion } = data

    // User Auth required or detect token, we check if peer valid
    // this.authService.verifySFUToken(room, data)

    // check if banned...
    if (room.isBanned(socket.id)) {
      this.logger.debug('peer is banned!', {
        roomId: data.roomId,
        peer: {
          id: socket.id,
          name: peerName,
          osName,
          osVersion,
          browserName,
          browserVersion,
        },
      })
      return Reply.error('You are banned from this room')
    }

    const peer = new Peer(socket.id, data)
    room.addPeer(peer)

    const activeRooms = this.roomService.getActiveRooms()
    this.logger.debug('current active rooms', activeRooms)

    const activeStreams = this.rtmpService.getRTMPActiveStreams()
    this.logger.debug('current active RTMP streams', activeStreams)

    this.logger.debug('current room id', socket.roomId)

    if (socket.roomId && !(socket.roomId in this.presenters)) {
      this.presenters[socket.roomId] = {}
    }

    // Set the presenters
    const presenter = {
      peerIp,
      peerName,
      isPresenter: this.isPeerPresenter(socket.roomId, socket.id),
    }
    this.presenters[socket.roomId][socket.id] = presenter

    this.logger.debug('Connected presenters grp by roomId', this.presenters)

    peer.updatePeerInfo({ type: 'presenter', status: presenter.isPresenter })

    this.logger.debug('Is presenter', {
      roomId: socket.roomId,
      peerName,
      peerPresenter: presenter.isPresenter,
    })

    if (room.isLocked() && !presenter.isPresenter) {
      this.logger.debug('The user was rejected because the room is locked, and they are not a presenter')
      return Reply.error('The room is locked')
    }

    if (room.isLobbyEnabled() && !presenter.isPresenter) {
      this.logger.debug(
        'The user is currently waiting to join the room because the lobby is enabled, and they are not a presenter',
      )
      room.broadcast(socket.id, 'roomLobby', {
        peerId,
        peerName,
        lobbyStatus: 'waiting',
      })
      return Reply.error('isLobby')
    }

    if (presenter.isPresenter && userAuthConfig.enabled && !userAuthConfig.locadAuth) {
      // const roomAllowedForUser = this.authService.isSFURoomAllowedForUser('[Join]', peerName, room.id)
      // if (!roomAllowedForUser) {
      //   this.logger.warn('Room not allowed for this peer', { peerName, roomId: room.id })
      //   return Reply.error('Room not allowed for this peer')
      // }
    }

    // SCENARIO: Notify when the first user join room and is awaiting assistance...
    if (room.getPeersCount() === 1) {
      // nodemailer.sendEmailAlert('join', {
      //   roomId: room.id,
      //   peerName,
      //   domain: socket.handshake.headers.host?.split(':')[0],
      //   os: osName ? `${osName} ${osVersion}` : '',
      //   browser: browserName ? `${browserName} ${browserVersion}` : '',
      // })
    }

    return Reply.success(room.toJson())
  }

  async getRouterRtpCapabilities(socket: Socket) {
    try {
      const { room, peer } = this.roomService.getRoomAndPeer(socket)
      if (!room || !peer) {
        return Reply.error('Room or Peer not found')
      }

      this.logger.debug('Get RouterRtpCapabilities', peer.name)
      const rtpCapabilities = room.getRtpCapabilities()

      // logger.debug('Get RouterRtpCapabilities callback', { callback: getRouterRtpCapabilities });
      return Reply.success({ rtpCapabilities })
    } catch (error: any) {
      this.logger.error('Get RouterRtpCapabilities error', error)
      return Reply.error(error.message)
    }
  }

  async createWebRtcTransport(socket: Socket) {
    try {
      const { room, peer } = this.roomService.getRoomAndPeer(socket)
      if (!room || !peer) {
        return Reply.error('Room or Peer not found')
      }

      this.logger.debug('Create WebRtc transport', peer.name)
      const createWebRtcTransport = await room.createWebRtcTransport(socket.id)

      // logger.debug('Create WebRtc transport callback', { callback: createWebRtcTransport });
      return Reply.success(createWebRtcTransport)
    } catch (error: any) {
      this.logger.error('Create WebRtc transport error', error)
      return Reply.error(error.message)
    }
  }

  async connectTransport(socket: Socket, { transportId, dtlsParameters }) {
    try {
      const { room, peer } = this.roomService.getRoomAndPeer(socket)
      if (!room || !peer) {
        return Reply.error('Room or Peer not found')
      }

      this.logger.debug('Connect transport', { peerName: peer.name, transportId })
      const connectTransport = await room.connectPeerTransport(socket.id, transportId, dtlsParameters)

      // logger.debug('Connect transport', { callback: connectTransport });

      return Reply.success({ connectTransport })
    } catch (error: any) {
      this.logger.error('Connect transport error', error)
      return Reply.error(error.message)
    }
  }

  async restartIce(socket: Socket, { transportId }) {
    try {
      const { room, peer } = this.roomService.getRoomAndPeer(socket)
      if (!room || !peer) {
        return Reply.error('Room or Peer not found')
      }

      const transport = peer.getTransport(transportId)

      if (!transport) {
        return Reply.error(`Restart ICE, transport with id "${transportId}" not found`)
      }

      const iceParameters = await transport.restartIce()

      this.logger.debug('Restart ICE callback', { callback: iceParameters })

      return Reply.success({ iceParameters })
    } catch (error: any) {
      this.logger.error('Restart ICE error', error)
      return Reply.error(error.message)
    }
  }

  async produce(socket: Socket, { producerTransportId, kind, appData, rtpParameters }) {
    try {
      const { room, peer } = this.roomService.getRoomAndPeer(socket)
      if (!room && !peer) {
        return Reply.error('Room or Peer not found')
      }

      const data = {
        kind,
        roomId: room.id,
        peerId: socket.id,
        type: appData.mediaType,
        status: true,
      }

      peer.updatePeerInfo(data)

      const producerId = await room.produce(socket.id, producerTransportId, rtpParameters, kind, appData.mediaType)

      this.logger.debug('Produce', {
        kind,
        type: appData.mediaType,
        peerId: socket.id,
        producerId,
      })

      // add & monitor producer audio level and active speaker
      if (kind === 'audio') {
        room.addProducerToAudioLevelObserver({ producerId })
        room.addProducerToActiveSpeakerObserver({ producerId })
      }

      // logger.debug('Producer transport callback', { callback: producerId });

      return Reply.success({ producerId })
    } catch (error: any) {
      this.logger.error('Producer transport error', error)
      return Reply.error(error.message)
    }
  }

  async producerClosed(socket: Socket, data: KeyValue) {
    const { room, peer } = this.roomService.getRoomAndPeer(socket)
    if (!room && !peer) {
      return Reply.error('Room or Peer not found')
    }

    peer.updatePeerInfo(data)
    room.closeProducer(socket.id, data.producerId)
  }

  async pauseProducer(socket: Socket, data: KeyValue) {
    const { producerId } = data
    try {
      const { room, peer } = this.roomService.getRoomAndPeer(socket)
      if (!room && !peer) {
        return Reply.error('Room or Peer not found')
      }

      const producer = peer.getProducer(producerId)

      if (!producer) {
        return Reply.error(`Producer with id "${producerId}" not found`)
      }

      await producer.pause()

      this.logger.debug('Producer paused', { peerName: peer.name, producerId })

      return Reply.success('successfully')
    } catch (error: any) {
      return Reply.error(error.message)
    }
  }

  async resumeProducer(socket: Socket, data: KeyValue) {
    const { producerId } = data
    try {
      const { room, peer } = this.roomService.getRoomAndPeer(socket)
      if (!room && !peer) {
        return Reply.error('Room or Peer not found')
      }

      const producer = peer.getProducer(producerId)

      if (!producer) {
        return Reply.error(`Producer with id "${producerId}" not found`)
      }

      await producer.resume()

      this.logger.debug('Producer resumed', { peerName: peer.name, producerId })

      return Reply.success('successfully')
    } catch (error: any) {
      return Reply.error(error.message)
    }
  }

  async consume(socket: Socket, { consumerTransportId, producerId, rtpCapabilities }) {
    try {
      const { room, peer } = this.roomService.getRoomAndPeer(socket)
      if (!room && !peer) {
        return Reply.error('Room or Peer not found')
      }

      const params = await room.consume(socket.id, consumerTransportId, producerId, rtpCapabilities)

      this.logger.debug('Consuming', {
        peerName: peer.name,
        producerId,
        consumerId: params?.id,
      })

      // logger.debug('Consumer transport callback', { callback: params });

      return Reply.success(params)
    } catch (error: any) {
      this.logger.error('Consumer transport error', error)
      return Reply.error(error.message)
    }
  }

  async resumeConsumer(socket: Socket, { consumerId }) {
    try {
      const { room, peer } = this.roomService.getRoomAndPeer(socket)
      if (!room && !peer) {
        return Reply.error('Room or Peer not found')
      }

      const consumer = peer.getConsumer(consumerId)

      if (!consumer) {
        return Reply.error(`consumer with id "${consumerId}" not found`)
      }

      await consumer.resume()

      this.logger.debug('Consumer resumed', { peerName: peer.name, consumerId })

      return Reply.success('successfully')
    } catch (error: any) {
      this.logger.error('Consumer transport error', error)
      return Reply.error(error.message)
    }
  }

  async disconnect(socket: Socket) {
    try {
      const { room, peer } = this.roomService.getRoomAndPeer(socket)
      if (!room || !peer) {
        return Reply.error('Room or Peer not found')
      }

      const isPresenter = await this.isPeerPresenter(socket.roomId, socket.id)

      this.logger.debug('[Disconnect] - peer name', peer.name)

      room.removePeer(socket.id)

      if (room.getPeers().size === 0) {
        this.rtmpService.stopRTMPActiveStreams(isPresenter, room)

        this.roomService.roomList.delete(socket.roomId)

        delete this.presenters[socket.roomId]

        this.logger.debug('[Disconnect] - Last peer - current presenters grouped by roomId', this.presenters)

        const activeRooms = this.roomService.getActiveRooms()

        this.logger.debug('[Disconnect] - Last peer - current active rooms', activeRooms)

        const activeStreams = this.rtmpService.getRTMPActiveStreams()

        this.logger.debug('[Disconnect] - Last peer - current active RTMP streams', activeStreams)
      }

      room.broadcast(socket.id, 'removeMe', this.removeMeData(socket, room, isPresenter))

      // if (isPresenter) authHost.remove(socket)

      socket.roomId = ''
    } catch (error: any) {
      return Reply.error(error.message)
    }
  }

  async exitRoom(socket: Socket) {
    try {
      const { room, peer } = this.roomService.getRoomAndPeer(socket)
      if (!room || !peer) {
        return Reply.error('Room or Peer not found')
      }

      const isPresenter = await this.isPeerPresenter(socket.roomId, socket.id)

      this.logger.debug('Exit room', peer.name)

      room.removePeer(socket.id)

      room.broadcast(socket.id, 'removeMe', this.removeMeData(socket, room, isPresenter))

      if (room.getPeers().size === 0) {
        this.rtmpService.stopRTMPActiveStreams(isPresenter, room)

        this.roomService.roomList.delete(socket.roomId)

        delete this.presenters[socket.roomId]

        this.logger.debug('[REMOVE ME] - Last peer - current presenters grouped by roomId', this.presenters)

        const activeRooms = this.roomService.getActiveRooms()

        this.logger.debug('[REMOVE ME] - Last peer - current active rooms', activeRooms)

        const activeStreams = this.rtmpService.getRTMPActiveStreams()

        this.logger.debug('[REMOVE ME] - Last peer - current active RTMP streams', activeStreams)
      }

      socket.roomId = ''

      // if (isPresenter) authHost.remove(socket)
      return Reply.success('Successfully exited room')
    } catch (error: any) {
      return Reply.error(error.message)
    }
  }

  // ==========
  async getProducers(socket: Socket) {
    try {
      const { room, peer } = this.roomService.getRoomAndPeer(socket)
      if (!room && !peer) {
        return Reply.error('Room or Peer not found')
      }

      this.logger.debug('Get producers', peer.name)

      // send all the current producer to newly joined member
      const producerList = room.getProducerListForPeer()

      socket.emit('newProducers', producerList)
    } catch (error: any) {
      throw new WsException(error.message)
    }
  }

  async updatePeerInfo(socket: Socket, data: KeyValue) {
    try {
      const { room, peer } = this.roomService.getRoomAndPeer(socket)
      if (!room || !peer) {
        return Reply.error('Room or Peer not found')
      }

      peer.updatePeerInfo(data)

      if (data.broadcast) {
        this.logger.debug('updatePeerInfo broadcast data')
        room.broadcast(socket.id, 'updatePeerInfo', data)
      }
    } catch (error: any) {
      this.logger.error(error.message)
    }
  }
}
