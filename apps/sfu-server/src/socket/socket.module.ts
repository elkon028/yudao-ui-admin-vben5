import { Module } from '@nestjs/common'
import { SocketGateway } from './socket.gateway'
import { SocketService } from './socket.service'
import { WorkerService } from './worker.service'
import { PeerService } from './peer.service'
import { RtmpFile, RtmpService, RtmpUrl } from './rtmp'
import { Room, RoomService } from './room'

@Module({
  providers: [
    SocketGateway,
    SocketService,
    RtmpService,
    RtmpFile,
    RtmpUrl,
    Room,
    RoomService,
    WorkerService,
    PeerService,
  ],
})
export class SocketModule {}
