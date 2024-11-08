import { Injectable } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { types } from 'mediasoup'
import { Server, Socket } from 'socket.io'
import { Room } from './room'
import { Peer } from '../peer'

@Injectable()
export class RoomService {
  roomList: Map<string, Room> = new Map()

  constructor(private readonly configService: ConfigService) {}

  create(roomId: string, worker: types.Worker, server: Server) {
    return new Room(roomId, worker, server, this.configService)
  }

  getActiveRooms() {
    const roomIds = [...this.roomList.keys()]
    const roomPeersArray = roomIds.map(roomId => {
      const room = this.roomList.get(roomId)
      const peerCount = room ? room.getPeers().size : 0
      const broadcasting = (room && room.isBroadcasting()) || false
      return {
        roomId,
        broadcasting,
        peerCount,
      }
    })
    return roomPeersArray
  }

  getRoomAndPeer(socket: Socket) {
    const room = this.getRoom(socket)
    const peer: Peer = this.getPeer(socket)

    return { room, peer }
  }

  getRoom(socket: Socket) {
    return this.roomList.get(socket.roomId)
  }

  getPeer(socket: Socket) {
    const room = this.getRoom(socket)
    return room.getPeer(socket.id)
  }

  hasRoom(socket: Socket) {
    return this.roomList.has(socket.roomId)
  }
}
