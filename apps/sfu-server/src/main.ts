import { ValidationPipe } from '@nestjs/common'
import { NestFactory } from '@nestjs/core'
import { FastifyAdapter, NestFastifyApplication } from '@nestjs/platform-fastify'
import { AppModule } from './app.module'
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger'

import { SFUHttpExceptionFilter, SFUResponseInterceptor } from './common'
import useAppConfig from './config/app.config'

const appConfig = useAppConfig()

async function bootstrap() {
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter({ https: appConfig.server.httpsOptions }),
  )
  app.enableCors(appConfig.server.cors)

  // 全局异常过滤器
  app.useGlobalFilters(new SFUHttpExceptionFilter())

  // 全局拦截器
  app.useGlobalInterceptors(new SFUResponseInterceptor())

  // 全局验证管道
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
    }),
  )
  // swagger文档
  const swaggerConfig = new DocumentBuilder()
    .setTitle('SFU-Server API')
    .setDescription('SFU-Server API 文档')
    .setVersion('1.0')
    .build()
  const document = SwaggerModule.createDocument(app, swaggerConfig)
  SwaggerModule.setup('/docs', app, document)

  await app.listen({
    port: Number(process.env.SFU_SERVER_PORT) || 3110,
    host: process.env.SFU_SERVER_HOST || '0.0.0.0',
  })
}

bootstrap()
