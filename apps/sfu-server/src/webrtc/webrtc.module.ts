import { Module } from '@nestjs/common'
import { HttpModule } from '@nestjs/axios'
import { WebrtcGateway } from './webrtc.gateway'
import { WebrtcService } from './webrtc.service'
import { WorkerService } from './worker.service'
import { FetchService } from './fetch.service'
import { RoomService } from './room'
import { RtmpService } from './rtmp'

@Module({
  imports: [
    HttpModule.register({
      timeout: 5000,
      maxRedirects: 5,
    }),
  ],
  providers: [WebrtcGateway, WebrtcService, WorkerService, FetchService, RoomService, RtmpService],
})
export class WebrtcModule {}
