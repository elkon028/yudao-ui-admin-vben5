import { Injectable, Logger } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'

import ffmpeg from 'fluent-ffmpeg'
import { Room } from '../room'

@Injectable()
export class RtmpUrl {
  private readonly logger = new Logger(`SFU-${RtmpUrl.name}`)

  room: Room
  socketId: string
  rtmpUrl: string
  ffmpegProcess: ffmpeg.FfmpegCommand | null = null

  constructor(private configService: ConfigService) {}

  create(socketId: string, room: Room) {
    ffmpeg.setFfmpegPath(this.configService.get('rtmp.ffmpeg', '/usr/bin/ffmpeg'))

    this.room = room
    this.rtmpUrl = ''
    this.socketId = socketId
    this.ffmpegProcess = null
    return this
  }

  async start(inputVideoURL: string, rtmpUrl: string) {
    if (this.ffmpegProcess) {
      this.logger.debug('Streaming is already in progress')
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
        .on('start', commandLine => this.logger.debug('ffmpeg process starting with command:', commandLine))
        .on('progress', _progress => {
          /* logger.debug('Processing', progress); */
        })
        .on('error', (err, stdout, stderr) => {
          this.ffmpegProcess = null
          if (!err.message.includes('Exiting normally')) {
            this.handleError(err.message, stdout, stderr)
          }
        })
        .on('end', () => {
          this.logger.debug('FFmpeg processing finished')
          this.ffmpegProcess = null
          this.handleEnd()
        })
        .run()

      this.logger.debug('RtmpUrl started', rtmpUrl)
      return true
    } catch (error: any) {
      this.logger.error('Error starting RtmpUrl', error.message)
      return false
    }
  }

  async stop() {
    if (this.ffmpegProcess) {
      try {
        this.ffmpegProcess.kill('SIGTERM')
        this.ffmpegProcess = null
        this.logger.debug('RtmpUrl stopped')
        return true
      } catch (error: any) {
        this.logger.error('Error stopping RtmpUrl', error.message)
        return false
      }
    } else {
      this.logger.debug('No RtmpUrl process to stop')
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
    this.logger.error(`Error: ${message}`, { stdout, stderr })
  }
}
