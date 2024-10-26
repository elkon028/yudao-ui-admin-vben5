import os from 'node:os'
import process from 'node:process'

import { getIPv4 } from './libs/utils'

const IPv4 = getIPv4()

const numWorkers = os.cpus().length
const config: AppConfig = {
  console: {
    timeZone: 'Asia/Shanghai',
    debug: true,
    colors: true,
  },
  server: {
    listen: {
      ip: '0.0.0.0',
      port: Number(process.env.PORT) || 3010,
    },
    ssl: {
      cert: './ssl/cert.pem',
      key: './ssl/key.pem',
    },
    cors: {
      origin: '*',
      methods: ['GET', 'POST'],
    },
    recording: {
      enabled: false,
      endpoint: '',
      dir: 'rec',
    },
    rtmp: {
      enabled: false,
      fromFile: true,
      fromUrl: true,
      fromStream: true,
      maxStreams: 1,
      server: 'rtmp://localhost:1935',
      appName: 'mirotalk',
      streamKey: '',
      secret: 'mirotalkRtmpSecret',
      apiSecret: 'mirotalkRtmpApiSecret',
      expirationHours: 4,
      dir: 'rtmp',
      ffmpeg: '/usr/bin/ffmpeg',
    },
  },
  middleware: {
    IpWhitelist: {
      enabled: false,
      allowed: ['127.0.0.1', '::1'],
    },
  },
  api: {
    keySecret: 'mirotalksfu_default_secret',
    allowed: {
      meetings: false,
      meeting: true,
      join: true,
      token: false,
      slack: true,
    },
  },
  jwt: {
    key: 'mirotalksfu_jwt_secret',
    exp: '1h',
  },
  oidc: {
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
  },
  host: {
    protected: false,
    userAuth: false,
    usersFromDb: false,
    usersApiEndpoint: 'http://localhost:9000/api/v1/user/isAuth',
    usersApiRoomAllowed: 'http://localhost:9000/api/v1/user/isRoomAllowed',
    usersApiRoomsAllowed: 'http://localhost:9000/api/v1/user/roomsAllowed',
    apiRoomExists: 'http://localhost:9000/api/v1/room/exists',
    usersApiSecretKey: 'mirotalkweb_default_secret',
    users: [
      {
        username: 'elkon',
        password: '1111',
        displayName: 'elkon',
        allowedRooms: ['*'],
      },
    ],
  },
  presenters: {
    list: ['Miroslav Pejic', 'miroslav.pejic.85@gmail.com'],
    joinFirst: true,
  },
  chatGPT: {
    enabled: false,
    basePath: 'https://api.openai.com/v1/',
    apiKey: '',
    model: 'gpt-3.5-turbo',
    maxTokens: 1000,
    temperature: 0,
  },
  videoAI: {
    enabled: false,
    basePath: 'https://api.heygen.com',
    apiKey: '',
    systemLimit:
      'You are a streaming avatar from MiroTalk SFU, an industry-leading product that specialize in videos communications.',
  },
  email: {
    alert: false,
    host: 'smtp.gmail.com',
    port: 587,
    username: 'your_username',
    password: 'your_password',
    sendTo: 'sfu.mirotalk@gmail.com',
  },
  ngrok: {
    // see: https://ngrok.com
    enabled: false,
    authToken: '',
  },
  sentry: {
    // see: https://sentry.io/
    enabled: false,
    DSN: '',
    tracesSampleRate: 0.5,
  },
  slack: {
    // see: https://api.slack.com/apps/
    enabled: false,
    signingSecret: '',
  },
  discord: {
    // see: https://discord.com/developers/
    enabled: false,
    token: '',
    commands: [
      {
        name: '/sfu',
        message: 'Here is your SFU meeting room:',
        baseUrl: 'https://sfu.mirotalk.com/join/',
      },
    ],
  },
  IPLookup: {
    enabled: false,
    getEndpoint(ip: string) {
      return `https://get.geojs.io/v1/ip/geo/${ip}.json`
    },
  },
  survey: { enabled: false, url: '' },
  redirect: { enabled: false, url: '' },
  mediasoup: {
    numWorkers,
    worker: {
      rtcMinPort: 40_000,
      rtcMaxPort: 40_100,
      disableLiburing: false, // https://github.com/axboe/liburing
      logLevel: 'error',
      logTags: ['info', 'ice', 'dtls', 'rtp', 'srtp', 'rtcp', 'rtx', 'bwe', 'score', 'simulcast', 'svc', 'sctp'],
    },
    audioLevelObserverEnabled: true,
    activeSpeakerObserverEnabled: false,
    router: {
      mediaCodecs: [
        {
          kind: 'audio',
          mimeType: 'audio/opus',
          clockRate: 48_000,
          channels: 2,
        },
        {
          kind: 'video',
          mimeType: 'video/VP8',
          clockRate: 90_000,
          parameters: {
            'x-google-start-bitrate': 1000,
          },
        },
        {
          kind: 'video',
          mimeType: 'video/VP9',
          clockRate: 90_000,
          parameters: {
            'profile-id': 2,
            'x-google-start-bitrate': 1000,
          },
        },
        {
          kind: 'video',
          mimeType: 'video/h264',
          clockRate: 90_000,
          parameters: {
            'packetization-mode': 1,
            'profile-level-id': '4d0032',
            'level-asymmetry-allowed': 1,
            'x-google-start-bitrate': 1000,
          },
        },
        {
          kind: 'video',
          mimeType: 'video/h264',
          clockRate: 90_000,
          parameters: {
            'packetization-mode': 1,
            'profile-level-id': '42e01f',
            'level-asymmetry-allowed': 1,
            'x-google-start-bitrate': 1000,
          },
        },
      ],
    },
    // WebRtcServerOptions
    webRtcServerActive: false,
    webRtcServerOptions: {
      listenInfos: [
        {
          port: 40_000,
          protocol: 'udp',
          ip: '0.0.0.0',
          announcedAddress: IPv4,
          portRange: { min: 40_000, max: 40_000 + numWorkers },
        },
        {
          port: 40_000,
          protocol: 'tcp',
          ip: '0.0.0.0',
          announcedAddress: IPv4,
          portRange: { min: 40_000, max: 40_000 + numWorkers },
        },
      ],
    },
    webRtcTransport: {
      listenInfos: [
        {
          protocol: 'udp',
          ip: '0.0.0.0',
          announcedAddress: IPv4,
          portRange: { min: 40_000, max: 40_100 },
        },
        {
          protocol: 'tcp',
          ip: '0.0.0.0',
          announcedAddress: IPv4,
          portRange: { min: 40_000, max: 40_100 },
        },
      ],
      initialAvailableOutgoingBitrate: 1_000_000,
      maxSctpMessageSize: 262_144,
    },
    maxIncomingBitrate: 1_500_000,
  },
}

export default config
