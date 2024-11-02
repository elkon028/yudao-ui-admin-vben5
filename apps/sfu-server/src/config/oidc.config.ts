import { registerAs } from '@nestjs/config'

export default registerAs('oidc', () => ({
  enabled: false,
  config: {
    issuerBaseURL: 'https://server.example.com',
    baseURL: `http://localhost:${process.env.PORT ?? 3010}`,
    clientID: 'clientID',
    clientSecret: 'clientSecret',
    secret: 'mirotalksfu-oidc-secret',
    authorizationParams: {
      response_type: 'code',
      scope: 'openid profile email',
    },
    authRequired: false,
    auth0Logout: true,
    routes: {
      callback: '/auth/callback',
      login: false,
      logout: '/logout',
    },
  },
}))
