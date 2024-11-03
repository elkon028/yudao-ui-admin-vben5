import { Logger } from '@nestjs/common'
import { Server, Socket } from 'socket.io'
import { ConnectedSocket, WebSocketGateway, WebSocketServer } from '@nestjs/websockets'
import { WebrtcService } from './webrtc.service'
import { WorkerService } from './worker.service'
import { Reply } from '@/common/reply'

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
      callback(await this.webrtcService.createRoom(client))
    })

    client.on('joinRoom', async (data: KeyValue, callback) => {
      callback(Reply.success('joinRoom success'))
    })
  }

  async handleDisconnect(@ConnectedSocket() client: Socket) {
    this.logger.log(`Client disconnected with id: ${client.id}`)
  }
}
