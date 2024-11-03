import { Module, ValidationPipe } from '@nestjs/common'
import { APP_PIPE } from '@nestjs/core'
import { TypeOrmModule } from '@nestjs/typeorm'
import { ConfigModule, ConfigService } from '@nestjs/config'
import { HttpModule } from '@nestjs/axios'
import { AppController } from './app.controller'
import { AppService } from './app.service'
import { WebModule } from './web/web.module'
import { AuthModule } from './auth/auth.module'
import { WebrtcModule } from './webrtc/webrtc.module'
import entities from '@/common/entities'
import config from './config'

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [...config],
    }),
    HttpModule.register({
      timeout: 5000,
      maxRedirects: 5,
    }),
    TypeOrmModule.forRoot({
      entities,
      type: 'better-sqlite3',
      database: './database.db',
      synchronize: true,
    }),
    WebModule,
    AuthModule,
    WebrtcModule,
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
