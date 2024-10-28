import * as fs from 'node:fs'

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
    cors: {
      origin: '*',
      methods: 'GET,POST',
      allowedHeaders: '*',
      credentials: true,
      preflightContinue: false,
      optionsSuccessStatus: 204,
    },
    httpsOptions,
  }
}
