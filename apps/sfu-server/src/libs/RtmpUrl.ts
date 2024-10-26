import ffmpeg from 'fluent-ffmpeg'

import config from '../config'
import Logger from './Logger'
import Room from './Room'

const ffmpegPath = config.server.rtmp && config.server.rtmp.ffmpeg ? config.server.rtmp.ffmpeg : '/usr/bin/ffmpeg'

ffmpeg.setFfmpegPath(ffmpegPath)

const logger = new Logger('RtmpUrl')

export default class RtmpUrl {
  room: Room
  socketId: string
  rtmpUrl: string
  ffmpegProcess: ffmpeg.FfmpegCommand | null
  constructor(socketId: string, room: Room) {
    this.room = room
    this.socketId = socketId
    this.rtmpUrl = ''
    this.ffmpegProcess = null
  }

  async start(inputVideoURL: string, rtmpUrl: string) {
    if (this.ffmpegProcess) {
      logger.debug('Streaming is already in progress')
      return false
    }

    this.rtmpUrl = rtmpUrl

    try {
      this.ffmpegProcess = ffmpeg(inputVideoURL)

      this.ffmpegProcess
        .inputOptions('-re') // Read input in real-time
        .audioCodec('aac') // Set audio codec to AAC
        .audioBitrate('128k') // Set audio bitrate to 128 kbps
        .videoCodec('libx264') // Set video codec to H.264
        .videoBitrate('3000k') // Set video bitrate to 3000 kbps
        .size('1280x720') // Scale video to 1280x720 resolution
        .format('flv') // Set output format to FLV
        .output(rtmpUrl)
        .on('start', (commandLine) => logger.info('ffmpeg process starting with command:', commandLine))
        .on('progress', (_progress) => {
          /* logger.debug('Processing', progress); */
        })
        .on('error', (err, stdout, stderr) => {
          this.ffmpegProcess = null
          if (!err.message.includes('Exiting normally')) {
            this.handleError(err.message, stdout, stderr)
          }
        })
        .on('end', () => {
          logger.info('FFmpeg processing finished')
          this.ffmpegProcess = null
          this.handleEnd()
        })
        .run()

      logger.info('RtmpUrl started', rtmpUrl)
      return true
    } catch (error: any) {
      logger.error('Error starting RtmpUrl', error.message)
      return false
    }
  }

  async stop() {
    if (this.ffmpegProcess) {
      try {
        this.ffmpegProcess.kill('SIGTERM')
        this.ffmpegProcess = null
        logger.info('RtmpUrl stopped')
        return true
      } catch (error: any) {
        logger.error('Error stopping RtmpUrl', error.message)
        return false
      }
    } else {
      logger.debug('No RtmpUrl process to stop')
      return true
    }
  }

  handleEnd() {
    if (!this.room) return
    this.room.send(this.socketId, 'endRTMPfromURL', { rtmpUrl: this.rtmpUrl })
    this.room.rtmpUrlStreamer = null
  }

  handleError(message: string, stdout: null | string, stderr: null | string) {
    if (!this.room) return
    this.room.send(this.socketId, 'errorRTMPfromURL', { message })
    this.room.rtmpUrlStreamer = null
    logger.error(`Error: ${message}`, { stdout, stderr })
  }
}
