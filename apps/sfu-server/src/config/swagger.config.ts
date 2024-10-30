import { DocumentBuilder } from '@nestjs/swagger'

export default new DocumentBuilder()
  .setTitle('SFU-Server API')
  .setDescription('SFU-Server API 文档')
  .setVersion('1.0')
  .build()
