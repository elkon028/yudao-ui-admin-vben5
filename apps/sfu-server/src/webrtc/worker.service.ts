import { Injectable, Logger } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'

import * as mediasoup from 'mediasoup'

@Injectable()
export class WorkerService {
  private readonly logger = new Logger(`SFU-${WorkerService.name}`)
  workers: mediasoup.types.Worker[] = []
  nextIndex = 0

  constructor(private readonly configService: ConfigService) {
    this.workers = []
    this.nextIndex = 0
  }

  async init() {
    try {
      await this.createWorkers()
    } catch (error: any) {
      this.logger.error('Create Worker ERROR --->', error)
      process.exit(1)
    }
  }

  async createWorkers() {
    try {
      const mediasoupConfig = this.configService.get('mediasoup')
      const { numWorkers } = mediasoupConfig

      const { logLevel, logTags, rtcMinPort, rtcMaxPort, disableLiburing } = mediasoupConfig.worker

      this.logger.debug(`Mediasoup Worker num: ${numWorkers}`)

      for (let i = 0; i < numWorkers; i++) {
        const worker = await mediasoup.createWorker({
          logLevel,
          logTags,
          rtcMinPort,
          rtcMaxPort,
          disableLiburing,
        })

        if (mediasoupConfig.webRtcServerActive) {
          const webRtcServerOptions = structuredClone(mediasoupConfig.webRtcServerOptions)
          const portIncrement = i

          for (const listenInfo of webRtcServerOptions.listenInfos) {
            if (!listenInfo.portRange && listenInfo.port) {
              listenInfo.port += portIncrement
            }
          }

          this.logger.debug('Create a WebRtcServer', {
            worker_pid: worker.pid,
            webRtcServerOptions,
          })

          const webRtcServer = await worker.createWebRtcServer(webRtcServerOptions)
          worker.appData.webRtcServer = webRtcServer
        }

        worker.on('died', () => {
          this.logger.error('Mediasoup worker died, exiting in 2 seconds... [pid:%d]', worker.pid)
          setTimeout(() => process.exit(1), 2000)
        })

        this.workers.push(worker)

        // setInterval(async () => {
        //   const usage = await worker.getResourceUsage()
        //   logger.info('mediasoup Worker resource usage', { worker_pid: worker.pid, usage })
        //   const dump = await worker.dump()
        //   logger.info('mediasoup Worker dump', { worker_pid: worker.pid, dump })
        // }, 120_000)
      }
    } catch (error: any) {
      this.logger.error('Create Worker ERROR --->', error)
    }
  }

  async getMediasoupWorker() {
    const worker = this.workers[this.nextIndex]
    if (++this.nextIndex === this.workers.length) this.nextIndex = 0
    return worker
  }
}
