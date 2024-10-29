import fs from 'node:fs'
import path from 'node:path'

export default () => {
  let httpsOptions = {}
  if (process.env.SFU_ENABLE_HTTPS) {
    httpsOptions = {
      key: fs.readFileSync(process.env.SFU_SSL_KEY_PATH),
      cert: fs.readFileSync(process.env.SFU_SSL_CERT_PATH),
      // passphrase: process.env.SFU_SSL_KEY_PASSPHRASE,
    }
  }
  return {
    server: {
      cors: {
        origin: '*',
        methods: 'GET,POST',
        allowedHeaders: '*',
        credentials: true,
        preflightContinue: false,
        optionsSuccessStatus: 204,
      },
      httpsOptions,
    },
    staticAssets: {
      root: path.join(__dirname, '../static'),
      prefix: '/static',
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
}
