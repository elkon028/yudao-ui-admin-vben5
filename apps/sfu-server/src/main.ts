import { ValidationPipe } from '@nestjs/common'
import { NestFactory } from '@nestjs/core'
import { NestExpressApplication } from '@nestjs/platform-express'
import { AppModule } from './app.module'
import { SFUErrorFilter, SFUResponseInterceptor } from './common'
import useAppConfig from './config/app.config'

const appConfig = useAppConfig()

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, appConfig.server)
  // 全局异常过滤器
  app.useGlobalFilters(new SFUErrorFilter())
  // 全局拦截器
  app.useGlobalInterceptors(new SFUResponseInterceptor())
  // 全局验证管道
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
    }),
  )

  await app.listen(Number(process.env.SFU_SERVER_PORT) || 3110, process.env.SFU_SERVER_HOST || '0.0.0.0')
}

bootstrap()
