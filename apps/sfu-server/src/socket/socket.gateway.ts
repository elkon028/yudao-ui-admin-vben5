import { Socket } from 'socket.io'
import { Logger, UseInterceptors } from '@nestjs/common'
import { ConnectedSocket, MessageBody, SubscribeMessage, WebSocketGateway } from '@nestjs/websockets'

import { SocketService } from './socket.service'
import { WorkerService } from './worker.service'
import { ValidatorService } from './validator.service'

import { Reply, SFUWsResponseInterceptor } from '@/common'
import useServerConfig from '@/config/server.config'

const serverConfig = useServerConfig()

// 统一返回
@UseInterceptors(new SFUWsResponseInterceptor())
@WebSocketGateway({
  cors: serverConfig.cors,
  transports: ['websocket'],
})
export class SocketGateway {
  private readonly logger = new Logger(`SFU-${SocketGateway.name}`)

  constructor(
    private readonly socketService: SocketService,
    private readonly workerService: WorkerService,
    private readonly validatorService: ValidatorService,
  ) {}

  async afterInit() {
    this.logger.debug('Socket server initialized')
    await this.workerService.init()
  }

  handleConnection(@ConnectedSocket() client: Socket) {
    this.logger.debug(`Client connected with id: ${client.id}`)
  }

  handleDisconnect(@ConnectedSocket() client: Socket) {
    this.logger.debug(`Client disconnected with id: ${client.id}`)
    this.socketService.disconnect(client)
  }

  @SubscribeMessage('createRoom')
  async createRoom(@ConnectedSocket() client: Socket, @MessageBody() data: any): Promise<KeyValue> {
    if (!this.validatorService.isValidRoomId(data.roomId)) {
      return Reply.error('Invalid roomId')
    }
    client.roomId = data.roomId
    return await this.socketService.createRoom(client)
  }

  @SubscribeMessage('joinRoom')
  async joinRoom(@ConnectedSocket() client: Socket, @MessageBody() data: any): Promise<KeyValue> {
    return await this.socketService.joinRoom(client, data)
  }
}
