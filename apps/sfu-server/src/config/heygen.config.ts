import { registerAs } from '@nestjs/config'

export default registerAs('heygen', () => ({
  enabled: false,
  basePath: 'https://api.heygen.com',
  apiKey: '',
  systemLimit:
    'You are a streaming avatar from MiroTalk SFU, an industry-leading product that specialize in videos communications.',
}))
