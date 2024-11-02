import { Module } from '@nestjs/common'
import { WebrtcService } from './webrtc.service'
import { WorkerService } from './worker.service'
import { WebrtcGateway } from './webrtc.gateway'

@Module({
  providers: [WebrtcGateway, WebrtcService, WorkerService],
})
export class WebrtcModule {}
