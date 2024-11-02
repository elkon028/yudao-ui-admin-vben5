import { registerAs } from '@nestjs/config'

export default registerAs('redirect', () => ({
  enabled: false,
  url: '',
}))
