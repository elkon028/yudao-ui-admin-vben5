import { registerAs } from '@nestjs/config'

export default registerAs('survey', () => ({
  enabled: false,
  url: '',
}))
