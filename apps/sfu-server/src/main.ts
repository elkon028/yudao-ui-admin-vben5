import { Logger, ValidationPipe } from '@nestjs/common'
import { NestFactory } from '@nestjs/core'
import { FastifyAdapter, NestFastifyApplication } from '@nestjs/platform-fastify'
import { AppModule } from './app.module'
import { SwaggerModule } from '@nestjs/swagger'

import { SFUExceptionFilter, SFUResponseInterceptor } from './common'
import useServerConfig from '@/config/server.config'
import swaggerConfig from '@/config/swagger.config'

async function bootstrap() {
  const logger = new Logger('bootstrap')
  const serverConfig = useServerConfig()
  const { https = null, cors = null, host = '0.0.0.0', port = 3110 } = serverConfig
  const app = await NestFactory.create<NestFastifyApplication>(AppModule, new FastifyAdapter({ https }), {
    cors,
    logger: ['debug', 'log', 'error', 'warn'],
  })

  // 全局异常过滤器
  app.useGlobalFilters(new SFUExceptionFilter())

  // 全局拦截器
  app.useGlobalInterceptors(new SFUResponseInterceptor())

  // 全局验证管道
  app.useGlobalPipes(new ValidationPipe({ transform: true }))

  // swagger文档
  const document = SwaggerModule.createDocument(app, swaggerConfig)
  SwaggerModule.setup('/docs', app, document)

  await app.listen({ port, host }, (_, address) => {
    logger.log(`SFUApp is runing on: ${address}`)
  })
}

bootstrap()
