import { Logger, UseInterceptors } from '@nestjs/common'
import { ConnectedSocket, MessageBody, SubscribeMessage, WebSocketGateway } from '@nestjs/websockets'
import { Socket } from 'socket.io'
import { SocketService } from './socket.service'
import { WorkerService } from './worker.service'
import { SFUWsResponseInterceptor } from '@/common'
import useAppConfig from '@/config/app.config'

const appConfig = useAppConfig()

@WebSocketGateway({
  cors: appConfig.server.cors,
  transports: ['websocket'],
})
// 统一返回
@UseInterceptors(new SFUWsResponseInterceptor())
export class SocketGateway {
  private readonly logger = new Logger(`SFU-${SocketGateway.name}`)

  constructor(
    private readonly socketService: SocketService,
    private readonly workerService: WorkerService,
  ) {}

  async afterInit() {
    this.logger.log('Socket server initialized')
    await this.workerService.init()
  }

  handleConnection(@ConnectedSocket() client: Socket) {
    this.logger.log(`Client connected with id: ${client.id}`)
  }

  handleDisconnect(@ConnectedSocket() client: Socket) {
    this.logger.log(`Client disconnected with id: ${client.id}`)
  }

  @SubscribeMessage('createRoom')
  async createRoom(@ConnectedSocket() client: Socket, @MessageBody() data: any): Promise<KeyValue> {
    client.roomId = data.roomId
    return await this.socketService.createRoom(client)
  }

  @SubscribeMessage('joinRoom')
  async joinRoom(@ConnectedSocket() client: Socket, @MessageBody() data: any): Promise<KeyValue> {
    return await this.socketService.joinRoom(client, data)
  }
}
