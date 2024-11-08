import { Injectable, Logger } from '@nestjs/common'
import { Room } from '../room'

@Injectable()
export class RtmpService {
  private readonly logger = new Logger(`SFU-${RtmpService.name}`)

  streams = {}
  rtmpFileStreamsCount = 0
  rtmpUrlStreamsCount = 0

  getRTMPActiveStreams() {
    return {
      rtmpStreams: Object.keys(this.streams).length,
      rtmpFileStreamsCount: this.rtmpFileStreamsCount,
      rtmpUrlStreamsCount: this.rtmpUrlStreamsCount,
    }
  }

  stopRTMPActiveStreams(isPresenter: boolean, room: Room) {
    if (isPresenter) {
      if (room.isRtmpFileStreamerActive()) {
        room.stopRTMP()
        this.rtmpFileStreamsCount--
        this.logger.debug('[REMOVE ME] - Stop RTMP Stream From FIle', this.rtmpFileStreamsCount)
      }
      if (room.isRtmpUrlStreamerActive()) {
        room.stopRTMPfromURL()
        this.rtmpUrlStreamsCount--
        this.logger.debug('[REMOVE ME] - Stop RTMP Stream From URL', this.rtmpUrlStreamsCount)
      }
    }
  }
}
