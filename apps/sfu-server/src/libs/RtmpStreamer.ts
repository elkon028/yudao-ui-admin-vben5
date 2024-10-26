import { PassThrough } from 'node:stream'

import ffmpeg from 'fluent-ffmpeg'

import config from '../config'
import Logger from './Logger'

const ffmpegPath = config.server.rtmp && config.server.rtmp.ffmpeg ? config.server.rtmp.ffmpeg : '/usr/bin/ffmpeg'
ffmpeg.setFfmpegPath(ffmpegPath)

const logger = new Logger('RtmpStreamer')

export class RtmpStreamer {
  rtmpUrl: any
  rtmpKey: any
  run: boolean
  stream: PassThrough
  declare ffmpegStream: ffmpeg.FfmpegCommand
  constructor(rtmpUrl: string, rtmpKey: string) {
    this.rtmpUrl = rtmpUrl
    this.rtmpKey = rtmpKey
    this.stream = new PassThrough()
    this.initFFmpeg()
    this.run = true
  }

  initFFmpeg() {
    this.ffmpegStream = ffmpeg()
    this.ffmpegStream
      .input(this.stream)
      .inputOptions('-re')
      .videoCodec('libx264')
      .videoBitrate('3000k')
      .size('1280x720')
      .audioCodec('aac')
      .audioBitrate('128k')
      .outputOptions(['-f flv'])
      .output(this.rtmpUrl)
      .on('start', (commandLine) => logger.info('ffmpeg command', { id: this.rtmpKey, cmd: commandLine }))
      .on('progress', (_progress) => {
        /* logger.debug('Processing', progress); */
      })
      .on('error', (err, stdout, stderr) => {
        if (!err.message.includes('Exiting normally')) {
          logger.error(`Error: ${err.message}`, { stdout, stderr })
        }
        this.end()
      })
      .on('end', () => {
        logger.info('FFmpeg process ended', this.rtmpKey)
        this.end()
      })
      .run()
  }

  write(chunk: any) {
    if (this.stream) this.stream.write(chunk)
  }

  isRunning() {
    return this.run
  }

  end() {
    if (this.stream) {
      this.stream.end()
      logger.info('RTMP streaming stopped', this.rtmpKey)
    }
    if (this.ffmpegStream) {
      this.ffmpegStream.kill('SIGTERM')
      logger.info('FFMPEG closed successfully', this.rtmpKey)
    }
    this.run = false
  }
}
