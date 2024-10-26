import fs from 'node:fs'

import ffmpeg from 'fluent-ffmpeg'

import config from '../config'
import Logger from './Logger'
import Room from './Room'

const ffmpegPath = config.server.rtmp && config.server.rtmp.ffmpeg ? config.server.rtmp.ffmpeg : '/usr/bin/ffmpeg'

ffmpeg.setFfmpegPath(ffmpegPath)

const log = new Logger('RtmpFile')

export default class RtmpFile {
  socketId: string
  room: Room
  rtmpUrl: string
  ffmpegProcess: ffmpeg.FfmpegCommand | null
  constructor(socketId: string, room: Room) {
    this.socketId = socketId
    this.room = room
    this.rtmpUrl = ''
    this.ffmpegProcess = null
  }

  async start(inputStream: fs.ReadStream, rtmpUrl: string) {
    if (this.ffmpegProcess) {
      log.debug('Streaming is already in progress')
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
        .on('start', (commandLine) => log.info('ffmpeg process starting with command:', commandLine))
        .on('progress', (_progress) => {
          /* log.debug('Processing', progress); */
        })
        .on('error', (err, stdout, stderr) => {
          this.ffmpegProcess = null
          if (!err.message.includes('Exiting normally')) {
            this.handleError(err.message, stdout, stderr)
          }
        })
        .on('end', () => {
          log.info('FFmpeg processing finished')
          this.ffmpegProcess = null
          this.handleEnd()
        })
        .run()

      log.info('RtmpFile started', rtmpUrl)
      return true
    } catch (error: any) {
      log.error('Error starting RtmpFile', error.message)
      return false
    }
  }

  async stop() {
    if (this.ffmpegProcess) {
      try {
        this.ffmpegProcess.kill('SIGTERM')
        this.ffmpegProcess = null
        log.info('RtmpFile stopped')
        return true
      } catch (error: any) {
        log.error('Error stopping RtmpFile', error.message)
        return false
      }
    } else {
      log.debug('No RtmpFile process to stop')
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
    log.error(`Error: ${message}`, { stdout, stderr })
  }
}
