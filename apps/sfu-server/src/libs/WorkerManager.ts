import process from 'node:process'

import mediasoup, { types } from 'mediasoup'

import config from '../config'
import Logger from './Logger'

const logger = new Logger('Server')

class WorkerManager {
  workers: types.Worker[] = []
  nextIndex = 0

  constructor() {
    this.workers = []
    this.nextIndex = 0
  }

  async createWorkers() {
    const { numWorkers } = config.mediasoup

    const { logLevel, logTags, rtcMinPort, rtcMaxPort, disableLiburing } = config.mediasoup.worker

    logger.info('Worker num:', numWorkers)

    for (let i = 0; i < numWorkers; i++) {
      const worker = await mediasoup.createWorker({
        logLevel,
        logTags,
        rtcMinPort,
        rtcMaxPort,
        disableLiburing,
      })

      if (config.mediasoup.webRtcServerActive) {
        const webRtcServerOptions = structuredClone(config.mediasoup.webRtcServerOptions)
        const portIncrement = i

        for (const listenInfo of webRtcServerOptions.listenInfos) {
          if (!listenInfo.portRange && listenInfo.port) {
            listenInfo.port += portIncrement
          }
        }

        logger.info('Create a WebRtcServer', {
          worker_pid: worker.pid,
          webRtcServerOptions,
        })

        const webRtcServer = await worker.createWebRtcServer(webRtcServerOptions)
        worker.appData.webRtcServer = webRtcServer
      }

      worker.on('died', () => {
        logger.error('Mediasoup worker died, exiting in 2 seconds... [pid:%d]', worker.pid)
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
  }

  async getMediasoupWorker() {
    const worker = this.workers[this.nextIndex]!
    if (++this.nextIndex === this.workers.length) this.nextIndex = 0
    return worker
  }
}

const workerManager = new WorkerManager()
export default workerManager
