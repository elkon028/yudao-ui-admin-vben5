import { Injectable, Logger } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'

import fs from 'node:fs'
import ffmpeg from 'fluent-ffmpeg'
import { Room } from '../room'

@Injectable()
export class RtmpFile {
  private readonly logger = new Logger(`SFU-${RtmpFile.name}`)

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

  async start(inputStream: fs.ReadStream, rtmpUrl: string) {
    if (this.ffmpegProcess) {
      this.logger.debug('Streaming is already in progress')
      return false
    }

    this.rtmpUrl = rtmpUrl

    try {
      this.ffmpegProcess = ffmpeg(inputStream)
      this.ffmpegProcess
        .inputOptions(['-re']) // Read input at native frame rate
        .outputOptions([
          '-c:v libx264', // Encode video to H.264
          '-preset veryfast', // Set preset to very fast
          '-maxrate 3000k', // Max bitrate for the video stream
          '-bufsize 6000k', // Buffer size
          '-g 50', // GOP size
          '-c:a aac', // Encode audio to AAC
          '-b:a 128k', // Bitrate for the audio stream
          '-f flv', // Output format
        ])
        .output(rtmpUrl)
        .on('start', commandLine => this.logger.debug('ffmpeg process starting with command:', commandLine))
        .on('progress', _progress => {
          /* this.logger.debug('Processing', progress); */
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

      this.logger.debug('RtmpFile started', rtmpUrl)
      return true
    } catch (error: any) {
      this.logger.error('Error starting RtmpFile', error.message)
      return false
    }
  }

  async stop() {
    if (this.ffmpegProcess) {
      try {
        this.ffmpegProcess.kill('SIGTERM')
        this.ffmpegProcess = null
        this.logger.debug('RtmpFile stopped')
        return true
      } catch (error: any) {
        this.logger.error('Error stopping RtmpFile', error.message)
        return false
      }
    } else {
      this.logger.debug('No RtmpFile process to stop')
      return true
    }
  }

  handleEnd() {
    if (!this.room) return
    this.room.send(this.socketId, 'endRTMP', { rtmpUrl: this.rtmpUrl })
    this.room.rtmpFileStreamer = null
  }

  handleError(message: string, stdout: null | string, stderr: null | string) {
    if (!this.room) return
    this.room.send(this.socketId, 'errorRTMP', { message })
    this.room.rtmpFileStreamer = null
    this.logger.error(`Error: ${message}`, { stdout, stderr })
  }
}
