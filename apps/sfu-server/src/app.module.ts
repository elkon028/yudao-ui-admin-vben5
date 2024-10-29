import { Module, ValidationPipe } from '@nestjs/common'
import { AppController } from './app.controller'
import { AppService } from './app.service'
import { HttpModule } from '@nestjs/axios'
import { ConfigModule, ConfigService } from '@nestjs/config'
import { ApiModule } from './api/api.module'
import { APP_PIPE } from '@nestjs/core'
import { SocketModule } from './socket/socket.module'
import config from './config'

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [...config],
    }),
    HttpModule,
    ApiModule,
    SocketModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    ConfigService,
    {
      // 全局验证管道(适用于混合模式)
      provide: APP_PIPE,
      useClass: ValidationPipe,
    },
  ],
})
export class AppModule {}
