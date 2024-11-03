export {}

declare module 'socket.io' {
  interface Socket {
    roomId: string
  }
}

declare module 'fastify' {
  interface FastifyRequest {
    user: Record<string, any>
  }
}

declare global {
  interface Fn<T = any> {
    (...arg: T[]): T
  }

  type Nullable<T> = null | T

  type ElRef<T extends HTMLElement = HTMLDivElement> = Nullable<T>

  type Recordable<T = any, K = string> = Record<K extends null | undefined ? string : K, T>

  interface KeyValue<T = any> {
    [key: string]: T
  }

  type AllowDynamicDelete<T> = {
    [P in keyof T]: T[P]
  }

  interface ResultType<T = any> {
    code: number
    message: string
    data: T
  }

  type UserModel = {
    allowedRooms: string[]
    displayName: string
    password: string
    username: string
  }

  type Moderator = {
    audio_cant_unmute: boolean
    audio_start_muted: boolean
    chat_cant_chatgpt: boolean
    chat_cant_privately: boolean
    screen_cant_share: boolean
    video_cant_unhide: boolean
    video_start_hidden: boolean
    video_start_privacy: boolean
  }

  type MediasoupConfig = {
    activeSpeakerObserverEnabled: boolean
    audioLevelObserverEnabled: boolean
    maxIncomingBitrate: number
    numWorkers: number
    router: types.RouterOptions
    webRtcServerActive: boolean
    webRtcServerOptions: types.WebRtcServerOptions
    webRtcTransport: types.WebRtcTransportOptions
    worker: types.WorkerSettings
  }

  type ApiConfig = {
    allowed: {
      join: boolean
      meeting: boolean
      meetings: boolean
      slack: boolean
      token: boolean
    }
    keySecret: string
  }

  type ChatGPTConfig = {
    apiKey: string
    basePath: string
    enabled: boolean
    maxTokens: number
    model: string
    temperature: number
  }

  type ConsoleConfig = {
    colors: boolean
    debug: boolean
    timeZone: string
  }

  type DiscordCommandConfig = {
    baseUrl: string
    message: string
    name: string
  }

  type DiscordConfig = {
    commands: DiscordCommandConfig[]
    enabled: boolean
    token: string
  }

  type EmailConfig = {
    alert: boolean
    host: string
    password: string
    port: number
    sendTo: string
    username: string
  }

  type HostConfig = {
    apiRoomExists: string
    protected: boolean
    userAuth: boolean
    users: UserModel[]
    usersApiEndpoint: string
    usersApiRoomAllowed: string
    usersApiRoomsAllowed: string
    usersApiSecretKey: string
    usersFromDb: boolean
  }

  type AppConfig = {
    api: ApiConfig
    chatGPT: ChatGPTConfig
    console: ConsoleConfig
    discord: DiscordConfig
    email: EmailConfig
    host: HostConfig
    IPLookup: {
      enabled: boolean
      getEndpoint: (ip: string) => string
    }
    jwt: {
      exp: string
      key: string
    }
    mediasoup: MediasoupConfig
    middleware: {
      IpWhitelist: {
        allowed: string[]
        enabled: boolean
      }
    }
    ngrok: {
      authToken: string
      enabled: boolean
    }
    oidc: {
      config: {
        auth0Logout: boolean
        authorizationParams: {
          response_type: string
          scope: string
        }
        authRequired: boolean
        baseURL: string
        clientID: string
        clientSecret: string
        issuerBaseURL: string
        routes: {
          callback: string
          login: boolean
          logout: string
        }
        secret: string
      }
      enabled: boolean
    }
    presenters: {
      joinFirst: boolean
      list: string[]
    }
    redirect: { enabled: boolean; url: string }
    sentry: {
      DSN: ''
      enabled: boolean
      tracesSampleRate: number
    }
    server: {
      cors: {
        methods: ('GET' | 'POST')[]
        origin: string
      }
      listen: {
        ip: string
        port: number
      }
      recording: {
        dir: string
        enabled: boolean
        endpoint: string
      }
      rtmp: {
        apiSecret: string
        appName: string
        dir: string
        enabled: boolean
        expirationHours: number
        ffmpeg: string
        fromFile: boolean
        fromStream: boolean
        fromUrl: boolean
        maxStreams: number
        secret: string
        server: string
        streamKey: string
      }
      ssl: {
        cert: string
        key: string
      }
    }
    slack: {
      enabled: boolean
      signingSecret: string
    }
    survey: {
      enabled: boolean
      url: string
    }
    videoAI: {
      apiKey: string
      basePath: string
      enabled: boolean
      systemLimit: string
    }
  }
}
