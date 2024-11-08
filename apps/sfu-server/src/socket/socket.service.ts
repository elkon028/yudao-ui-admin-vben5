import { Socket } from 'socket.io'
import { Injectable, Logger } from '@nestjs/common'

import { ConfigService } from '@nestjs/config'
import { AuthService } from '@/auth/auth.service'
import { WorkerService } from './worker.service'
import { ValidatorService } from './validator.service'
import { FetchService } from './fetch.service'
import { PeerService } from './peer.service'
import { RtmpService } from './rtmp'
import { Room, RoomService } from './room'

import * as utils from '@/utils'
import { Reply } from '@/common'

@Injectable()
export class SocketService {
  private readonly logger = new Logger(`SFU-${SocketService.name}`)

  private presenters: KeyValue = {}

  constructor(
    private readonly configService: ConfigService,
    private readonly authService: AuthService,
    private readonly fetchService: FetchService,
    private readonly workerService: WorkerService,
    private readonly validatorService: ValidatorService,
    private readonly roomService: RoomService,
    private readonly peerService: PeerService,
    private readonly rtmpService: RtmpService,
    private readonly room: Room,
  ) {}

  async isPeerPresenter(roomId: string, peerId: string, peerName: string, peerUUID: string) {
    // TODO: check if user is presenter
    console.log('isPeerPresenter', roomId, peerId, peerName, peerUUID)
    return false
  }

  removeMeData(socket: Socket, room: Room, peerName: string, isPresenter: boolean) {
    const roomId = room && socket.roomId
    const peerCounts = room && room.getPeers().size > 0
    const data = {
      roomId,
      peerId: socket.id,
      peerName,
      peerCounts,
      isPresenter,
    }
    this.logger.debug('[REMOVE ME DATA]', data)
    return data
  }

  async createRoom(socket: Socket) {
    if (this.roomService.roomList.has(socket.roomId)) {
      this.logger.debug('Room already exists', { roomId: socket.roomId, socketId: socket.id })
      return Reply.error('Room already exists', { roomId: socket.roomId })
    } else {
      this.logger.debug('Created room', { roomId: socket.roomId, socketId: socket.id })
      const worker = await this.workerService.getMediasoupWorker()
      this.roomService.roomList.set(socket.roomId, this.room.create(socket.roomId, worker))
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

    if (!this.validatorService.isValidRoomId(socket.roomId)) {
      this.logger.warn('[JoinRoom] - Invalid room name', socket.roomId)
      return Reply.error('Invalid room name')
    }

    const { peerName, peerId, peerUUID, osName, osVersion, browserName, browserVersion } = data.peerInfo

    // User Auth required or detect token, we check if peer valid
    this.authService.verifySFUToken(room, data.peerInfo)

    // check if banned...
    if (room.isBanned(peerUUID)) {
      this.logger.debug('peer is banned!', {
        roomId: data.roomId,
        peer: {
          name: peerName,
          uuid: peerUUID,
          osName,
          osVersion,
          browserName,
          browserVersion,
        },
      })
      return Reply.error('You are banned from this room')
    }

    // check if user already joined
    const peer = this.peerService.create(socket.id, data)
    room.addPeer(peer)

    const activeRooms = this.roomService.getActiveRooms()
    this.logger.debug('current active rooms', activeRooms)

    const activeStreams = this.rtmpService.getRTMPActiveStreams()
    this.logger.debug('current active RTMP streams', activeStreams)

    if (socket.roomId && !(socket.roomId in this.presenters)) {
      this.presenters[socket.roomId] = {}
    }

    // Set the presenters
    const presenter = {
      peerIp,
      peerName,
      peerUUID,
      // The first room to join is the presenter
      isPresenter: Object.keys(this.presenters[socket.roomId]).length === 0,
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
      const roomAllowedForUser = this.authService.isSFURoomAllowedForUser('[Join]', peerName, room.id)
      if (!roomAllowedForUser) {
        this.logger.warn('Room not allowed for this peer', { peerName, roomId: room.id })
        return Reply.error('Room not allowed for this peer')
      }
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

    return room.toJson()
  }

  async getRouterRtpCapabilities(socket: Socket) {
    try {
      const { room, peer } = this.roomService.getRoomAndPeer(socket)
      if (!room || !peer) {
        return Reply.error('Room or Peer not found')
      }

      const { peerName } = peer

      this.logger.debug('Get RouterRtpCapabilities', peerName)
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

      const { peerName } = peer

      this.logger.debug('Create WebRtc transport', peerName)
      const createWebRtcTransport = await room.createWebRtcTransport(socket.id)

      // logger.debug('Create WebRtc transport callback', { callback: createWebRtcTransport });
      return Reply.success({ createWebRtcTransport })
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

      const { peerName } = peer

      this.logger.debug('Connect transport', { peerName, transportId })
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
      const { peerName } = peer

      // peerInfo.audio OR video ON
      const data = {
        roomId: room.id,
        peerId: socket.id,
        peerName,
        kind,
        type: appData.mediaType,
        status: true,
      }

      peer.updatePeerInfo(data)

      const producerId = await room.produce(socket.id, producerTransportId, rtpParameters, kind, appData.mediaType)

      this.logger.debug('Produce', {
        kind,
        type: appData.mediaType,
        peerName,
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

  async consume(socket: Socket, { consumerTransportId, producerId, rtpCapabilities }) {
    try {
      const { room, peer } = this.roomService.getRoomAndPeer(socket)
      if (!room && !peer) {
        return Reply.error('Room or Peer not found')
      }

      const { peerName } = peer
      const params = await room.consume(socket.id, consumerTransportId, producerId, rtpCapabilities)

      this.logger.debug('Consuming', {
        peerName,
        producerId,
        consumerId: params?.id,
      })

      // logger.debug('Consumer transport callback', { callback: params });

      return Reply.success({ params })
    } catch (error: any) {
      this.logger.error('Consumer transport error', error)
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

  async pauseProducer(socket: Socket, { producerId }) {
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

      const { peerName } = peer

      this.logger.debug('Producer paused', { peerName, producerId })

      return Reply.success('successfully')
    } catch (error: any) {
      return Reply.error(error.message)
    }
  }

  async resumeProducer(socket: Socket, { producerId }) {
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

      const { peerName } = peer

      this.logger.debug('Producer resumed', { peerName, producerId })

      return Reply.success('successfully')
    } catch (error: any) {
      return Reply.error(error.message)
    }
  }

  async getProducers(socket: Socket) {
    try {
      const { room, peer } = this.roomService.getRoomAndPeer(socket)
      if (!room && !peer) {
        return Reply.error('Room or Peer not found')
      }

      const { peerName } = peer

      this.logger.debug('Get producers', peerName)

      // send all the current producer to newly joined member
      const producerList = room.getProducerListForPeer()

      socket.emit('newProducers', producerList)
    } catch (error: any) {
      return Reply.error(error.message)
    }
  }

  async getPeerCounts(socket: Socket) {
    try {
      const { room, peer } = this.roomService.getRoomAndPeer(socket)
      if (!room && !peer) {
        return Reply.error('Room or Peer not found')
      }

      const { peerName } = peer

      this.logger.debug('Get peer counts', peerName)

      const peerCounts = room.getPeersCount()

      return Reply.success({ peerCounts })
    } catch (error: any) {
      return Reply.error(error.message)
    }
  }

  async cmd(socket: Socket, data: KeyValue) {
    try {
      const room = this.roomService.getRoom(socket)
      if (!room) {
        return Reply.error('Room not found')
      }

      switch (data.type) {
        case 'ejectAll': {
          const { peerName, peerUUID } = data
          const isPresenter = await this.isPeerPresenter(socket.roomId, socket.id, peerName, peerUUID)
          if (!isPresenter) return
          break
        }
        case 'privacy': {
          const peer = room.getPeer(socket.id)
          peer?.updatePeerInfo({ type: data.type, status: data.active })
          break
        }
        default: {
          break
        }
      }

      data.broadcast ? room.broadcast(socket.id, 'cmd', data) : room.sendTo(data.peerId, 'cmd', data)
    } catch (error: any) {
      return Reply.error(error.message)
    }
  }

  async roomAction(socket: Socket, data: KeyValue) {
    try {
      const room = this.roomService.getRoom(socket)
      if (!room) {
        return Reply.error('Room not found')
      }

      this.logger.debug('Room action:', data)

      const isPresenter = await this.isPeerPresenter(socket.roomId, socket.id, data.peerName, data.peerUUID)

      switch (data.action) {
        case 'broadcasting': {
          if (!isPresenter) return
          room.setIsBroadcasting(data.roomBroadcasting)
          room.broadcast(socket.id, 'roomAction', data.action)
          break
        }
        case 'checkPassword': {
          const roomData = {
            room: {},
            password: 'KO',
          }
          if (data.password === room?.getPassword()) {
            roomData.room = room.toJson()
            roomData.password = 'OK'
          }
          room.sendTo(socket.id, 'roomPassword', roomData)
          break
        }
        case 'hostOnlyRecordingOff': {
          if (!isPresenter) return
          room.setHostOnlyRecording(false)
          room.broadcast(socket.id, 'roomAction', data.action)
          break
        }
        case 'hostOnlyRecordingOn': {
          if (!isPresenter) return
          room.setHostOnlyRecording(true)
          room.broadcast(socket.id, 'roomAction', data.action)
          break
        }
        case 'isBanned': {
          this.logger.debug('The user has been banned from the room due to spamming messages', data)
          room.addBannedPeer(data.peerUUID)
          break
        }
        case 'lobbyOff': {
          if (!isPresenter) return
          room.setLobbyEnabled(false)
          room.broadcast(socket.id, 'roomAction', data.action)
          break
        }
        case 'lobbyOn': {
          if (!isPresenter) return
          room.setLobbyEnabled(true)
          room.broadcast(socket.id, 'roomAction', data.action)
          break
        }
        case 'lock': {
          if (!isPresenter) return
          if (!room.isLocked()) {
            room.setLocked(true, data.password)
            room.broadcast(socket.id, 'roomAction', data.action)
          }
          break
        }
        case 'unlock': {
          if (!isPresenter) return
          room.setLocked(false)
          room.broadcast(socket.id, 'roomAction', data.action)
          break
        }
        default: {
          break
        }
      }

      this.logger.debug('Room status', {
        broadcasting: room.isBroadcasting(),
        locked: room.isLocked(),
        lobby: room.isLobbyEnabled(),
        hostOnlyRecording: room.isHostOnlyRecording(),
      })
    } catch (error: any) {
      return Reply.error(error.message)
    }
  }

  async roomLobby(socket: Socket, data: KeyValue) {
    try {
      const room = this.roomService.getRoom(socket)
      if (!room) {
        return Reply.error('Room not found')
      }

      data.room = room.toJson()

      this.logger.debug('Room lobby', data)

      if (data.peersId && data.broadcast) {
        for (const peerId in data.peersId) {
          room.sendTo(data.peersId[peerId], 'roomLobby', data)
        }
      } else {
        room.sendTo(data.peerId, 'roomLobby', data)
      }
    } catch (error: any) {
      return Reply.error(error.message)
    }
  }

  async peerAction(socket: Socket, data: KeyValue) {
    try {
      const room = this.roomService.getRoom(socket)
      if (!room) {
        return Reply.error('Room not found')
      }

      this.logger.debug('Peer action', data)

      const presenterActions = ['mute', 'unmute', 'hide', 'unhide', 'stop', 'start', 'eject', 'ban', 'geoLocation']

      if (presenterActions.includes(data.action)) {
        const isPresenter = await this.isPeerPresenter(socket.roomId, socket.id, data.from_peerName, data.from_peerUUID)
        if (!isPresenter) return {}
      }
      if (data.action === 'ban') room.addBannedPeer(data.to_peerUUID)
      data.broadcast ? room.broadcast(data.peerId, 'peerAction', data) : room.sendTo(data.peerId, 'peerAction', data)
    } catch (error: any) {
      return Reply.error(error.message)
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
      return Reply.error(error.message)
    }
  }

  async updateRoomModerator(socket: Socket, data: KeyValue) {
    try {
      const room = this.roomService.getRoom(socket)
      if (!room) {
        return Reply.error('Room not found')
      }

      const isPresenter = await this.isPeerPresenter(socket.roomId, socket.id, data.peerName, data.peerUUID)

      if (!isPresenter) return

      const moderator = data.moderator

      room.updateRoomModerator(moderator)

      switch (moderator.type) {
        case 'audio_cant_unmute':
        case 'chat_cant_chatgpt':
        case 'chat_cant_privately':
        case 'screen_cant_share':
        case 'video_cant_unhide': {
          room.broadcast(socket.id, 'updateRoomModerator', moderator)
          break
        }
        default: {
          break
        }
      }
    } catch (error: any) {
      return Reply.error(error.message)
    }
  }

  async updateRoomModeratorALL(socket: Socket, data: KeyValue) {
    try {
      const room = this.roomService.getRoom(socket)
      if (!room) {
        return Reply.error('Room not found')
      }

      const isPresenter = await this.isPeerPresenter(socket.roomId, socket.id, data.peerName, data.peerUUID)

      if (!isPresenter) return

      const moderator = data.moderator

      room.updateRoomModeratorALL(moderator)

      room.broadcast(socket.id, 'updateRoomModeratorALL', moderator)
    } catch (error: any) {
      return Reply.error(error.message)
    }
  }

  async getRoomInfo(socket: Socket) {
    try {
      const { room, peer } = this.roomService.getRoomAndPeer(socket)
      if (!room && !peer) {
        return Reply.error('Room or Peer not found')
      }

      const { peerName } = peer

      this.logger.debug('Send Room Info to', peerName)

      return Reply.success(room.toJson())
    } catch (error: any) {
      return Reply.error(error.message)
    }
  }

  async fileInfo(socket: Socket, data: KeyValue) {
    try {
      const room = this.roomService.getRoom(socket)
      if (!room) {
        return Reply.error('Room not found')
      }

      if (!this.validatorService.isValidFileName(data.fileName)) {
        this.logger.debug('File name not valid', data)
        return Reply.error('File name not valid')
      }

      this.logger.debug('Send File Info', data)

      data.broadcast ? room?.broadcast(socket.id, 'fileInfo', data) : room.sendTo(data.peerId, 'fileInfo', data)
    } catch (error: any) {
      return Reply.error(error.message)
    }
  }

  async file(socket: Socket, data: KeyValue) {
    try {
      const room = this.roomService.getRoom(socket)
      if (!room) {
        return Reply.error('Room not found')
      }

      data.broadcast ? room?.broadcast(socket.id, 'file', data) : room.sendTo(data.peerId, 'file', data)
    } catch (error: any) {
      return Reply.error(error.message)
    }
  }

  async fileAbort(socket: Socket, data: KeyValue) {
    try {
      const room = this.roomService.getRoom(socket)
      if (!room) {
        return Reply.error('Room not found')
      }

      room.broadcast(socket.id, 'fileAbort', data)
    } catch (error: any) {
      return Reply.error(error.message)
    }
  }

  async receiveFileAbort(socket: Socket, data: KeyValue) {
    try {
      const room = this.roomService.getRoom(socket)
      if (!room) {
        return Reply.error('Room not found')
      }

      room.broadcast(socket.id, 'receiveFileAbort', data)
    } catch (error: any) {
      return Reply.error(error.message)
    }
  }

  async shareVideoAction(socket: Socket, data: KeyValue) {
    try {
      const room = this.roomService.getRoom(socket)
      if (!room) {
        return Reply.error('Room not found')
      }

      if (data.action === 'open' && !this.validatorService.isValidHttpURL(data.video_url)) {
        this.logger.debug('Video src not valid', data)
        return
      }

      this.logger.debug('Share video: ', data)

      data.peerId === 'all'
        ? room.broadcast(socket.id, 'shareVideoAction', data)
        : room.sendTo(data.peerId, 'shareVideoAction', data)
    } catch (error: any) {
      return Reply.error(error.message)
    }
  }

  async wbCanvasToJson(socket: Socket, data: KeyValue) {
    try {
      const room = this.roomService.getRoom(socket)
      if (!room) {
        return Reply.error('Room not found')
      }

      room.broadcast(socket.id, 'wbCanvasToJson', data)
    } catch (error: any) {
      return Reply.error(error.message)
    }
  }

  async whiteboardAction(socket: Socket, data: KeyValue) {
    try {
      const room = this.roomService.getRoom(socket)
      if (!room) {
        return Reply.error('Room not found')
      }

      this.logger.debug('Whiteboard', data)
      room.broadcast(socket.id, 'whiteboardAction', data)
    } catch (error: any) {
      return Reply.error(error.message)
    }
  }

  async setVideoOff(socket: Socket, data: KeyValue) {
    try {
      const room = this.roomService.getRoom(socket)
      if (!room) {
        return Reply.error('Room not found')
      }

      this.logger.debug('Video off data', data.peerName)

      room.broadcast(socket.id, 'setVideoOff', data)
    } catch (error: any) {
      return Reply.error(error.message)
    }
  }

  async recordingAction(socket: Socket, data: KeyValue) {
    try {
      const room = this.roomService.getRoom(socket)
      if (!room) {
        return Reply.error('Room not found')
      }

      this.logger.debug('Recording action', data)

      room.broadcast(socket.id, 'recordingAction', data)
    } catch (error: any) {
      return Reply.error(error.message)
    }
  }

  async refreshParticipantsCount(socket: Socket) {
    try {
      const room = this.roomService.getRoom(socket)
      if (!room) {
        return Reply.error('Room not found')
      }

      const peerCounts = room.getPeers().size

      const data = {
        roomId: socket.roomId,
        peerCounts,
      }

      this.logger.debug('Refresh Participants count', data)
      room.broadcast(socket.id, 'refreshParticipantsCount', data)
    } catch (error: any) {
      return Reply.error(error.message)
    }
  }

  async message(socket: Socket, data: KeyValue) {
    try {
      const { room, peer } = this.roomService.getRoomAndPeer(socket)
      if (!room || !peer) {
        return Reply.error('Room or Peer not found')
      }

      const { peerName } = peer

      const realPeer = data.peerName === peerName

      if (!realPeer) {
        this.logger.warn('Fake message detected', {
          ip: utils.getSocketIp(socket),
          realFrom: peerName,
          fakeFrom: data.peerName,
          msg: data.peer_msg,
        })
        return
      }

      this.logger.debug('message', data)

      data.toPeerId === 'all' ? room.broadcast(socket.id, 'message', data) : room.sendTo(data.toPeerId, 'message', data)
    } catch (error: any) {
      return Reply.error(error.message)
    }
  }

  async getRTMP(socket: Socket) {
    try {
      const room = this.roomService.getRoom(socket)
      if (!room) {
        return Reply.error('Room not found')
      }

      const rtmpFiles = await room.getRTMP(this.configService.get('rtmp').dir)
      return Reply.success(rtmpFiles)
    } catch (error: any) {
      return Reply.error(error.message)
    }
  }

  async startRTMP(socket: Socket, data: KeyValue) {
    try {
      const room = this.roomService.getRoom(socket)
      if (!room) {
        return Reply.error('Room not found')
      }

      const rtmpConfig = this.configService.get('rtmp')
      const ngrokConfig = this.configService.get('ngrok')

      if (rtmpConfig.enabled && this.rtmpService.rtmpFileStreamsCount >= rtmpConfig.maxStreams) {
        this.logger.warn('RTMP max file streams reached', this.rtmpService.rtmpFileStreamsCount)
        return Reply.error('RTMP max file streams reached')
      }

      const { peerName, peerUUID, file } = data
      const isPresenter = await this.isPeerPresenter(socket.roomId, socket.id, peerName, peerUUID)
      if (!isPresenter) {
        return Reply.error('You are not the presenter')
      }

      const host = ngrokConfig.enabled ? 'localhost' : socket.handshake.headers.host?.split(':')[0]
      const rtmp = await room.startRTMP(socket.id, room, host, 1935, `../${rtmpConfig.dir}/${file}`)

      if (rtmp) this.rtmpService.rtmpFileStreamsCount++

      this.logger.debug('startRTMP - rtmpFileStreamsCount ---->', this.rtmpService.rtmpFileStreamsCount)

      return Reply.success(rtmp)
    } catch (error: any) {
      return Reply.error(error.message)
    }
  }

  async stopRTMP(socket: Socket) {
    try {
      const room = this.roomService.getRoom(socket)
      if (!room) {
        return Reply.error('Room not found')
      }

      this.rtmpService.rtmpFileStreamsCount--

      this.logger.debug('stopRTMP - rtmpFileStreamsCount ---->', this.rtmpService.rtmpFileStreamsCount)

      await room.stopRTMP()
      return Reply.success(this.rtmpService.rtmpFileStreamsCount)
    } catch (error: any) {
      return Reply.error(error.message)
    }
  }

  async endOrErrorRTMP(socket: Socket) {
    try {
      const room = this.roomService.getRoom(socket)
      if (!room) {
        return Reply.error('Room not found')
      }

      this.rtmpService.rtmpFileStreamsCount--

      this.logger.debug('stopRTMP - rtmpFileStreamsCount ---->', this.rtmpService.rtmpFileStreamsCount)
      return Reply.success(this.rtmpService.rtmpFileStreamsCount)
    } catch (error: any) {
      return Reply.error(error.message)
    }
  }

  async startRTMPfromURL(socket: Socket, data: KeyValue) {
    try {
      const room = this.roomService.getRoom(socket)
      if (!room) {
        return Reply.error('Room not found')
      }

      const rtmpConfig = this.configService.get('rtmp')
      const ngrokConfig = this.configService.get('ngrok')

      if (rtmpConfig.enabled && this.rtmpService.rtmpUrlStreamsCount >= rtmpConfig.maxStreams) {
        this.logger.warn('RTMP max Url streams reached', this.rtmpService.rtmpUrlStreamsCount)
        return Reply.error('RTMP max Url streams reached')
      }

      const { peerName, peerUUID, inputVideoURL } = data
      const isPresenter = await this.isPeerPresenter(socket.roomId, socket.id, peerName, peerUUID)
      if (!isPresenter) {
        return Reply.error('You are not the presenter')
      }

      const host = ngrokConfig.enabled ? 'localhost' : socket.handshake.headers.host?.split(':')[0]
      const rtmp = await room.startRTMPfromURL(socket.id, room, host, 1935, inputVideoURL)

      if (rtmp) this.rtmpService.rtmpUrlStreamsCount++

      this.logger.debug('startRTMPfromURL - rtmpUrlStreamsCount ---->', this.rtmpService.rtmpUrlStreamsCount)

      return Reply.success(rtmp)
    } catch (error: any) {
      return Reply.error(error.message)
    }
  }

  async stopRTMPfromURL(socket: Socket) {
    try {
      const room = this.roomService.getRoom(socket)
      if (!room) {
        return Reply.error('Room not found')
      }

      this.rtmpService.rtmpUrlStreamsCount--

      this.logger.debug('stopRTMPfromURL - rtmpUrlStreamsCount ---->', this.rtmpService.rtmpUrlStreamsCount)

      await room.stopRTMPfromURL()
      return Reply.success(this.rtmpService.rtmpUrlStreamsCount)
    } catch (error: any) {
      return Reply.error(error.message)
    }
  }

  async endOrErrorRTMPfromURL(socket: Socket) {
    try {
      const room = this.roomService.getRoom(socket)
      if (!room) {
        return Reply.error('Room not found')
      }

      this.rtmpService.rtmpUrlStreamsCount--

      this.logger.debug('endRTMPfromURL - rtmpUrlStreamsCount ---->', this.rtmpService.rtmpUrlStreamsCount)
      return Reply.success(this.rtmpService.rtmpUrlStreamsCount)
    } catch (error: any) {
      return Reply.error(error.message)
    }
  }

  async createPoll(socket: Socket, data: KeyValue) {
    try {
      const room = this.roomService.getRoom(socket)
      if (!room) {
        return Reply.error('Room not found')
      }

      const { question, options } = data
      const roomPolls = room.getPolls()
      roomPolls.push({ question, options, voters: new Map() })
      room.sendToAll('updatePolls', room.convertPolls(roomPolls))
      this.logger.debug('[Poll] createPoll', roomPolls)

      return Reply.success(roomPolls)
    } catch (error: any) {
      return Reply.error(error.message)
    }
  }

  async vote(socket: Socket, data: KeyValue) {
    try {
      const { room, peer } = this.roomService.getRoomAndPeer(socket)
      if (!room || !peer) {
        return Reply.error('Room or Peer not found')
      }

      const { peerName } = peer

      const roomPolls = room.getPolls()

      const poll = roomPolls[data.pollIndex]
      if (poll) {
        poll.voters.set(peerName, data.option)
        room.sendToAll('updatePolls', room.convertPolls(roomPolls))
        this.logger.debug('[Poll] vote', roomPolls)
      }

      return Reply.success(roomPolls)
    } catch (error: any) {
      return Reply.error(error.message)
    }
  }

  async updatePoll(socket: Socket) {
    try {
      const room = this.roomService.getRoom(socket)
      if (!room) {
        return Reply.error('Room not found')
      }

      const roomPolls = room.getPolls()

      if (roomPolls.length > 0) {
        room.sendToAll('updatePolls', room.convertPolls(roomPolls))
        this.logger.debug('[Poll] updatePoll', roomPolls)
      }

      return Reply.success(roomPolls)
    } catch (error: any) {
      return Reply.error(error.message)
    }
  }

  async endPoll(socket: Socket, data: KeyValue) {
    try {
      const room = this.roomService.getRoom(socket)
      if (!room) {
        return Reply.error('Room not found')
      }

      const { index, question, options } = data
      const roomPolls = room.getPolls()

      if (roomPolls[index]) {
        roomPolls[index].question = question
        roomPolls[index].options = options
        room.sendToAll('updatePolls', roomPolls)
        this.logger.debug('[Poll] editPoll', roomPolls)
      }

      return Reply.success(roomPolls)
    } catch (error: any) {
      return Reply.error(error.message)
    }
  }

  async deletePoll(socket: Socket, data: KeyValue) {
    try {
      const room = this.roomService.getRoom(socket)
      if (!room) {
        return Reply.error('Room not found')
      }

      const roomPolls = room.getPolls()
      const { index } = data
      if (roomPolls[index]) {
        roomPolls.splice(index, 1)
        room.sendToAll('updatePolls', roomPolls)
        this.logger.debug('[Poll] deletePoll', roomPolls)
      }

      return Reply.success(roomPolls)
    } catch (error: any) {
      return Reply.error(error.message)
    }
  }

  async editorChange(socket: Socket, data: KeyValue) {
    try {
      const room = this.roomService.getRoom(socket)
      if (!room) {
        return Reply.error('Room not found')
      }

      room.broadcast(socket.id, 'editorChange', data)

      return Reply.success(true)
    } catch (error: any) {
      return Reply.error(error.message)
    }
  }

  async editorActions(socket: Socket, data: KeyValue) {
    try {
      const room = this.roomService.getRoom(socket)
      if (!room) {
        return Reply.error('Room not found')
      }

      this.logger.debug('editorActions', data)

      room.broadcast(socket.id, 'editorActions', data)

      return Reply.success(true)
    } catch (error: any) {
      return Reply.error(error.message)
    }
  }

  async editorUpdate(socket: Socket, data: KeyValue) {
    try {
      const room = this.roomService.getRoom(socket)
      if (!room) {
        return Reply.error('Room not found')
      }

      this.logger.debug('editorUpdate', data)

      room.broadcast(socket.id, 'editorUpdate', data)

      return Reply.success(true)
    } catch (error: any) {
      return Reply.error(error.message)
    }
  }

  async disconnect(socket: Socket) {
    try {
      const { room, peer } = this.roomService.getRoomAndPeer(socket)
      if (!room || !peer) {
        return Reply.error('Room or Peer not found')
      }

      const { peerName, peerUUID } = peer

      const isPresenter = await this.isPeerPresenter(socket.roomId, socket.id, peerName, peerUUID)

      this.logger.debug('[Disconnect] - peer name', peerName)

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

      room.broadcast(socket.id, 'removeMe', this.removeMeData(socket, room, peerName, isPresenter))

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

      const { peerName, peerUUID } = peer || {}

      const isPresenter = await this.isPeerPresenter(socket.roomId, socket.id, peerName, peerUUID)

      this.logger.debug('Exit room', peerName)

      room.removePeer(socket.id)

      room.broadcast(socket.id, 'removeMe', this.removeMeData(socket, room, peerName, isPresenter))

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
}
