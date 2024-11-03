import mediasoupConfig from './mediasoup.config'
import rtmpConfig from './rtmp.config'
import jwtConfig from './jwt.config'
import IPLookupConfig from './iplookup.config'
import userAuthConfig from './user.auth.config'
import oidcConfig from './oidc.config'
import serverConfig from './server.config'
import ngrokConfig from './ngrok.config'
import chatGPTConfig from './chatGPT.config'
import recordingConfig from './recording.config'
import redirectConfig from './redirect.config'
import sentryConfig from './sentry.config'
import surveyConfig from './survey.config'
import heygenConfig from './heygen.config'

export default [
  serverConfig,
  rtmpConfig,
  jwtConfig,
  mediasoupConfig,
  IPLookupConfig,
  userAuthConfig,
  oidcConfig,
  ngrokConfig,
  heygenConfig,
  chatGPTConfig,
  recordingConfig,
  redirectConfig,
  sentryConfig,
  surveyConfig,
]
