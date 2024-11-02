import { Injectable } from '@nestjs/common'
import { Socket } from 'socket.io'
import { Room } from './room'
import { PeerService } from '../peer.service'

@Injectable()
export class RoomService {
  roomList: Map<string, Room> = new Map()

  getActiveRooms() {
    const roomIds = [...this.roomList.keys()]
    const roomPeersArray = roomIds.map(roomId => {
      const room = this.roomList.get(roomId)
      const peerCount = room ? room.getPeers().size : 0
      const broadcasting = (room && room.isBroadcasting()) || false
      return {
        roomId,
        broadcasting,
        peers: peerCount,
      }
    })
    return roomPeersArray
  }

  getRoomAndPeer(socket: Socket) {
    const room = this.getRoom(socket)
    const peer: PeerService = this.getPeer(socket)

    return { room, peer }
  }

  getRoom(socket: Socket) {
    return this.roomList.get(socket.roomId)
  }

  getPeer(socket: Socket) {
    const room = this.getRoom(socket)
    return room.getPeer(socket.id)
  }

  roomExists(socket: Socket) {
    return this.roomList.has(socket.roomId)
  }
}
