import fs from 'node:fs'
import { registerAs } from '@nestjs/config'

export default registerAs('app', () => {
  return {
    server: {
      port: 3110,
      host: '0.0.0.0',
      // If the value is false, do not enable CORS
      cors: {
        origin: '*',
        methods: 'GET,POST',
        allowedHeaders: '*',
        credentials: true,
        preflightContinue: false,
        optionsSuccessStatus: 204,
      },
      // If the value is null, do not enable SSL
      https: {
        key: fs.readFileSync('./certs/key.pem'),
        cert: fs.readFileSync('./certs/cert.pem'),
        // passphrase: process.env.SFU_SSL_KEY_PASSPHRASE,
      },
    },
    feature: {
      recording: {
        enabled: false,
        endpoint: '',
        dir: 'rec',
      },
      videoAI: {
        enabled: false,
        basePath: 'https://api.heygen.com',
        apiKey: '',
        systemLimit:
          'You are a streaming avatar from MiroTalk SFU, an industry-leading product that specialize in videos communications.',
      },
      sentry: {
        // see: https://sentry.io/
        enabled: false,
        DSN: '',
        tracesSampleRate: 0.5,
      },
      survey: { enabled: false, url: '' },
      redirect: { enabled: false, url: '' },
    },
  }
})
