import { utils } from '@libs/utils'

export default () => {
  const IPv4 = utils.getIPv4()
  const numWorkers = utils.cpus().length
  return {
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
}
