import { Module } from '@nestjs/common'
import { HttpModule } from '@nestjs/axios'
import { AuthModule } from '@/auth/auth.module'
import { SocketGateway } from './socket.gateway'

import { SocketService } from './socket.service'
import { WorkerService } from './worker.service'
import { FetchService } from './fetch.service'
import { PeerService } from './peer.service'
import { ValidatorService } from './validator.service'
import { ChatGPTService } from './chatgpt.server'
import { HeygenVideoService } from './heygen.video.service'
import { Room, RoomService } from './room'
import { RtmpFile, RtmpService, RtmpUrl } from './rtmp'

@Module({
  imports: [
    AuthModule,
    HttpModule.register({
      timeout: 5000,
      maxRedirects: 5,
    }),
  ],
  providers: [
    SocketGateway,
    SocketService,
    FetchService,
    RtmpService,
    RtmpFile,
    RtmpUrl,
    Room,
    RoomService,
    WorkerService,
    ValidatorService,
    PeerService,
    ChatGPTService,
    HeygenVideoService,
  ],
})
export class SocketModule {}
