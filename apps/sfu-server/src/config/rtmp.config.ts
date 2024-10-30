import { registerAs } from '@nestjs/config'

export default registerAs('rtmp', () => ({
  enabled: false,
  fromFile: true,
  fromUrl: true,
  fromStream: true,
  maxStreams: 1,
  server: 'rtmp://localhost:1935',
  appName: 'mirotalk',
  streamKey: '',
  secret: 'mirotalkRtmpSecret',
  apiSecret: 'mirotalkRtmpApiSecret',
  expirationHours: 4,
  dir: 'rtmp',
  ffmpeg: '/usr/bin/ffmpeg',
}))
