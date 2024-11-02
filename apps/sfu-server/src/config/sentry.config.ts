import { registerAs } from '@nestjs/config'

export default registerAs('sentry', () => ({
  // see: https://sentry.io/
  enabled: false,
  DSN: '',
  tracesSampleRate: 0.5,
}))
