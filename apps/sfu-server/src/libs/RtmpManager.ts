import type Room from './Room'

import Logger from './Logger'

const logger = new Logger('RtmpManager')

class RtmpManager {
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
        logger.info('[REMOVE ME] - Stop RTMP Stream From FIle', this.rtmpFileStreamsCount)
      }
      if (room.isRtmpUrlStreamerActive()) {
        room.stopRTMPfromURL()
        this.rtmpUrlStreamsCount--
        logger.info('[REMOVE ME] - Stop RTMP Stream From URL', this.rtmpUrlStreamsCount)
      }
    }
  }
}

const rtmpManager = new RtmpManager()
export default rtmpManager
