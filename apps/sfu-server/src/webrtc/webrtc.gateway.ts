import { Logger } from '@nestjs/common'
import { Server, Socket } from 'socket.io'
import { ConnectedSocket, WebSocketGateway, WebSocketServer } from '@nestjs/websockets'
import { WebrtcService } from './webrtc.service'
import { WorkerService } from './worker.service'

@WebSocketGateway({
  namespace: 'webrtc',
  transports: ['websocket'],
})
export class WebrtcGateway {
  @WebSocketServer()
  server: Server

  private readonly logger = new Logger(`SFU-${WebrtcGateway.name}`)
  constructor(
    private readonly webrtcService: WebrtcService,
    private readonly workerService: WorkerService,
  ) {}

  async afterInit() {
    this.logger.log('Socket server initialized')
    await this.workerService.init()
  }

  async handleConnection(@ConnectedSocket() client: Socket) {
    this.logger.log(`Client connected with id: ${client.id}`)

    client.on('createRoom', async (data: KeyValue, callback) => {
      client.roomId = data.roomId
      callback(await this.webrtcService.createRoom(client, this.server))
    })

    client.on('joinRoom', async (data: KeyValue, callback) => {
      callback(await this.webrtcService.joinRoom(client, data))
    })

    client.on('getRouterRtpCapabilities', async (_, callback) => {
      callback(await this.webrtcService.getRouterRtpCapabilities(client))
    })

    client.on('createWebRtcTransport', async (_, callback) => {
      callback(await this.webrtcService.createWebRtcTransport(client))
    })

    client.on('connectTransport', async (data: any, callback) => {
      callback(await this.webrtcService.connectTransport(client, data))
    })

    client.on('restartIce', async (data: any, callback) => {
      callback(await this.webrtcService.restartIce(client, data))
    })

    client.on('produce', async (data: any, callback) => {
      callback(await this.webrtcService.produce(client, data))
    })

    client.on('producerClosed', async (data: KeyValue) => {
      await this.webrtcService.producerClosed(client, data)
    })

    client.on('pauseProducer', async (data: KeyValue, callback) => {
      callback(await this.webrtcService.pauseProducer(client, data))
    })

    client.on('resumeProducer', async (data: KeyValue, callback) => {
      callback(await this.webrtcService.resumeProducer(client, data))
    })

    // ==========

    client.on('consume', async (data: any, callback) => {
      callback(await this.webrtcService.consume(client, data))
    })

    client.on('resumeConsumer', async (data: any, callback) => {
      callback(await this.webrtcService.resumeConsumer(client, data))
    })

    // ==========
    client.on('getProducers', () => this.webrtcService.getProducers(client))

    client.on('exitRoom', async (_, callback) => {
      callback(await this.webrtcService.exitRoom(client))
    })

    client.on('updatePeerInfo', async (data: KeyValue) => {
      await this.webrtcService.updatePeerInfo(client, data)
    })
  }

  async handleDisconnect(@ConnectedSocket() client: Socket) {
    this.logger.debug(`Client disconnected with id: ${client.id}`)
    this.webrtcService.disconnect(client)
  }
}
