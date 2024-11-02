import { registerAs } from '@nestjs/config'

export default registerAs('ngrok', () => ({
  // see: https://ngrok.com
  enabled: false,
  authToken: '',
}))
