import { Injectable, Logger } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { Socket } from 'socket.io'

import { Room, RoomService } from './room'
import { WorkerService } from './worker.service'

import { Reply } from '@/common'

@Injectable()
export class SocketService {
  private readonly logger = new Logger(`SFU-${SocketService.name}`)

  constructor(
    private configService: ConfigService,
    private workerService: WorkerService,
    private roomService: RoomService,
    private room: Room,
  ) {}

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

  async joinRoom(socket: Socket, _data: any) {
    const room = this.roomService.getRoom(socket)
    if (!room) {
      return Reply.error('Room not found')
    }
    return {}
  }
}
