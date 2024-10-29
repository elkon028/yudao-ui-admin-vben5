import { Injectable, Logger } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { Socket } from 'socket.io'

import { Room, RoomService } from './room'
import { WorkerService } from './worker.service'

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
      return { roomId: socket.roomId, error: 'Room already exists' }
    } else {
      this.logger.debug('Created room', { roomId: socket.roomId, socketId: socket.id })
      const worker = await this.workerService.getMediasoupWorker()
      this.roomService.roomList.set(socket.roomId, this.room.create(socket.roomId, worker))
      return { roomId: socket.roomId }
    }
  }
}
