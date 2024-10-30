import { ValidationPipe } from '@nestjs/common'
import { NestFactory } from '@nestjs/core'
import { FastifyAdapter, NestFastifyApplication } from '@nestjs/platform-fastify'
import { AppModule } from './app.module'
import { SwaggerModule } from '@nestjs/swagger'

import { SFUHttpExceptionFilter, SFUResponseInterceptor } from './common'
import useAppConfig from '@/config/app.config'
import swaggerConfig from '@/config/swagger.config'

const appConfig = useAppConfig()

async function bootstrap() {
  const { https = null, port = 3110, host = '0.0.0.0', cors = null } = appConfig.server
  const app = await NestFactory.create<NestFastifyApplication>(AppModule, new FastifyAdapter({ https }), { cors })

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
  const document = SwaggerModule.createDocument(app, swaggerConfig)
  SwaggerModule.setup('/docs', app, document)

  await app.listen({ port, host })
}

bootstrap()
