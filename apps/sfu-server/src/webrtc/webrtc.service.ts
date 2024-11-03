import { Socket } from 'socket.io'
import { Injectable, Logger } from '@nestjs/common'

import { ConfigService } from '@nestjs/config'
import { WorkerService } from './worker.service'
import { FetchService } from './fetch.service'
import { PeerService } from './peer.service'
import { RtmpService } from './rtmp'
import { Room, RoomService } from './room'

import * as utils from '@/utils'
import { Reply } from '@/common'

@Injectable()
export class WebrtcService {
  private readonly logger = new Logger(`SFU-${WebrtcService.name}`)

  private presenters: KeyValue = {}

  constructor(
    private readonly configService: ConfigService,
    private readonly workerService: WorkerService,
    private readonly fetchService: FetchService,
    private readonly peerService: PeerService,
    private readonly rtmpService: RtmpService,
    private readonly roomService: RoomService,
    private readonly room: Room,
  ) {}

  async createRoom(socket: Socket) {
    if (this.roomService.hasRoom(socket)) {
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

    this.logger.log('User joined', data)

    if (!utils.isValidRoomId(socket.roomId)) {
      this.logger.warn('[JoinRoom] - Invalid room name', socket.roomId)
      return Reply.error('Invalid room name')
    }

    const { peerName, peerId, osName, osVersion, browserName, browserVersion } = data.peerInfo

    // User Auth required or detect token, we check if peer valid
    // this.authService.verifySFUToken(room, data.peerInfo)

    // check if banned...
    if (room.isBanned(socket.id)) {
      this.logger.log('peer is banned!', {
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

    // check if user already joined
    const peer = this.peerService.create(socket.id, data)
    room.addPeer(peer)

    const activeRooms = this.roomService.getActiveRooms()
    this.logger.log('current active rooms', activeRooms)

    const activeStreams = this.rtmpService.getRTMPActiveStreams()
    this.logger.log('current active RTMP streams', activeStreams)

    if (socket.roomId && !(socket.roomId in this.presenters)) {
      this.presenters[socket.roomId] = {}
    }

    // Set the presenters
    const presenter = {
      peerIp,
      peerName,
      // The first room to join is the presenter
      isPresenter: Object.keys(this.presenters[socket.roomId]).length === 0,
    }
    this.presenters[socket.roomId][socket.id] = presenter

    this.logger.log('Connected presenters grp by roomId', this.presenters)

    peer.updatePeerInfo({ type: 'presenter', status: presenter.isPresenter })

    this.logger.log('Is presenter', {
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

    return room.toJson()
  }
}
