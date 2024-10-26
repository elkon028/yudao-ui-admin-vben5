import type { Server as SocketIOServer } from 'socket.io'

import fs from 'node:fs'

import crypto from 'crypto-js'
import { types } from 'mediasoup'
import { v4 as uuidv4 } from 'uuid'

import config from '../config'
import Logger from './Logger'
import Peer from './Peer'
import RtmpFile from './RtmpFile'
import RtmpUrl from './RtmpUrl'
import { resolvePath } from './utils'

const logger = new Logger('Room')

const { audioLevelObserverEnabled, activeSpeakerObserverEnabled } = config.mediasoup

export default class Room {
  id: any
  io: SocketIOServer
  worker: types.Worker
  webRtcServer: any
  webRtcServerActive: boolean
  audioLevelObserver: null | types.AudioLevelObserver
  audioLevelObserverEnabled: boolean
  audioLastUpdateTime: number
  activeSpeakerObserverEnabled: boolean
  activeSpeakerObserver: null | types.ActiveSpeakerObserver
  _isBroadcasting: boolean
  _isLocked: boolean
  _isLobbyEnabled: boolean
  _roomPassword: null | string
  _hostOnlyRecording: boolean
  recording: { recSyncServerEndpoint: string; recSyncServerRecording: boolean }
  _moderator: Moderator
  survey: { enabled: boolean; url: string }
  redirect: { enabled: boolean; url: string }
  videoAIEnabled: boolean
  peers: Map<any, Peer>
  bannedPeers: string[]
  webRtcTransport: types.WebRtcTransportOptions
  router: null | types.Router
  routerSettings: types.RouterOptions
  rtmpFileStreamer: null | RtmpFile
  rtmpUrlStreamer: null | RtmpUrl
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
  polls: Array<any>

  constructor(roomId: string, worker: types.Worker, io: SocketIOServer) {
    this.id = roomId
    this.io = io
    this.worker = worker
    this.webRtcServer = worker.appData.webRtcServer
    this.webRtcServerActive = config.mediasoup.webRtcServerActive
    this.audioLevelObserver = null
    this.audioLevelObserverEnabled = audioLevelObserverEnabled === undefined ? true : audioLevelObserverEnabled
    this.audioLastUpdateTime = 0
    this.activeSpeakerObserverEnabled =
      activeSpeakerObserverEnabled === undefined ? false : activeSpeakerObserverEnabled
    this.activeSpeakerObserver = null
    // ##########################
    this._isBroadcasting = false
    // ##########################
    this._isLocked = false
    this._isLobbyEnabled = false
    this._roomPassword = null
    this._hostOnlyRecording = false
    // ##########################
    this.recording = {
      recSyncServerRecording: config?.server?.recording?.enabled || false,
      recSyncServerEndpoint: config?.server?.recording?.endpoint || '',
    }
    // ##########################
    this._moderator = {
      video_start_privacy: false,
      audio_start_muted: false,
      video_start_hidden: false,
      audio_cant_unmute: false,
      video_cant_unhide: false,
      screen_cant_share: false,
      chat_cant_privately: false,
      chat_cant_chatgpt: false,
    }
    this.survey = config.survey
    this.redirect = config.redirect
    this.videoAIEnabled = config?.videoAI?.enabled || false
    this.peers = new Map()
    this.bannedPeers = []
    this.webRtcTransport = config.mediasoup.webRtcTransport
    this.router = null
    this.routerSettings = config.mediasoup.router
    this.createTheRouter()

    // RTMP configuration
    this.rtmpFileStreamer = null
    this.rtmpUrlStreamer = null
    this.rtmp = config.server.rtmp || false

    // Polls
    this.polls = []
  }

  // ####################################################
  // ROOM INFO
  // ####################################################

  toJson() {
    return {
      id: this.id,
      broadcasting: this._isBroadcasting,
      recording: this.recording,
      config: {
        isLocked: this._isLocked,
        isLobbyEnabled: this._isLobbyEnabled,
        hostOnlyRecording: this._hostOnlyRecording,
      },
      rtmp: {
        enabled: this.rtmp && this.rtmp.enabled,
        fromFile: this.rtmp && this.rtmp.fromFile,
        fromUrl: this.rtmp && this.rtmp.fromUrl,
        fromStream: this.rtmp && this.rtmp.fromStream,
      },
      moderator: this._moderator,
      survey: this.survey,
      redirect: this.redirect,
      videoAIEnabled: this.videoAIEnabled,
      thereIsPolls: this.thereIsPolls(),
      peers: JSON.stringify([...this.peers]),
    }
  }

  // ##############################################
  // POLLS
  // ##############################################

  thereIsPolls() {
    return this.polls.length > 0
  }

  getPolls() {
    return this.polls
  }

  convertPolls(polls: Array<any>) {
    return polls.map((poll) => {
      const voters = poll.voters ? Object.fromEntries(poll.voters.entries()) : {}
      return { ...poll, voters }
    })
  }

  // ##############################################
  // RTMP from FILE
  // ##############################################

  isRtmpFileStreamerActive() {
    return this.rtmpFileStreamer
  }

  async getRTMP(dir = 'rtmp') {
    //
    const folderPath = resolvePath(`../${dir}`)
    logger.debug('[getRTMP] Files from dir', folderPath)

    try {
      // Create dir if not exists
      if (!fs.existsSync(folderPath)) {
        logger.debug('[getRTMP] Dir not exists going to create', folderPath)
        fs.mkdirSync(folderPath, { recursive: true })
      }
      const files = fs.readdirSync(folderPath)
      logger.info('[getRTMP] Files', files)
      return files
    } catch (error: any) {
      logger.error(`[getRTMP] Error reading directory: ${error.message}`)
      return []
    }
  }

  async startRTMP(socketId: string, room: Room, host = 'localhost', port = 1935, file = '../rtmp/BigBuckBunny.mp4') {
    if (!this.rtmp || !this.rtmp.enabled) {
      logger.debug('[startRTMP] Server is not enabled or missing the config')
      return false
    }

    if (this.rtmpFileStreamer) {
      logger.debug('[startRTMP] Already in progress')
      return false
    }

    const inputFilePath = resolvePath(file)

    if (!fs.existsSync(inputFilePath)) {
      logger.error(`[startRTMP] File not found: ${inputFilePath}`)
      return false
    }

    logger.debug('[startRTMP] Read all stream from file', inputFilePath)

    this.rtmpFileStreamer = new RtmpFile(socketId, room)

    const inputStream = fs.createReadStream(inputFilePath)

    const rtmpUrl = this.getRTMPUrl(host, port)

    const rtmpRun = await this.rtmpFileStreamer.start(inputStream, rtmpUrl)

    if (!rtmpRun) {
      this.rtmpFileStreamer = null
      return this.rtmpFileStreamer
    }
    return rtmpUrl
  }

  async stopRTMP() {
    if (!this.rtmp || !this.rtmp.enabled) {
      logger.debug('[stopRTMP] Server is not enabled or missing the config')
      return false
    }
    if (this.rtmpFileStreamer) {
      await this.rtmpFileStreamer.stop()
      this.rtmpFileStreamer = null
      logger.debug('[stopRTMP] Streamer Stopped successfully!')
      return true
    } else {
      logger.debug('[stopRTMP] No process to stop')
      return false
    }
  }

  // ####################################################
  // RTMP from URL
  // ####################################################

  isRtmpUrlStreamerActive() {
    return this.rtmpUrlStreamer
  }

  async startRTMPfromURL(
    socketId: string,
    room: Room,
    host = 'localhost',
    port = 1935,
    inputVideoURL = 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
  ) {
    if (!this.rtmp || !this.rtmp.enabled) {
      logger.debug('[startRTMPfromURL] Server is not enabled or missing the config')
      return false
    }

    if (this.rtmpUrlStreamer) {
      logger.debug('[startRTMPfromURL] Already in progress')
      return false
    }

    logger.debug('[startRTMPfromURL] Input video URL', inputVideoURL)

    this.rtmpUrlStreamer = new RtmpUrl(socketId, room)

    const rtmpUrl = this.getRTMPUrl(host, port)

    const rtmpRun = await this.rtmpUrlStreamer.start(inputVideoURL, rtmpUrl)

    if (!rtmpRun) {
      this.rtmpUrlStreamer = null
      return this.rtmpUrlStreamer
    }
    return rtmpUrl
  }

  async stopRTMPfromURL() {
    if (!this.rtmp || !this.rtmp.enabled) {
      logger.debug('[stopRTMPfromURL] Server is not enabled or missing the config')
      return false
    }
    if (this.rtmpUrlStreamer) {
      await this.rtmpUrlStreamer.stop()
      this.rtmpUrlStreamer = null
      logger.debug('[stopRTMPfromURL] Streamer Stopped successfully!')
      return true
    } else {
      logger.debug('[stopRTMPfromURL] No process to stop')
      return false
    }
  }

  // ####################################################
  // RTMP COMMON
  // ####################################################

  getRTMPUrl(host: string, port: number) {
    const rtmpServer = this.rtmp.server === '' ? false : this.rtmp.server
    const rtmpAppName = this.rtmp.appName === '' ? 'live' : this.rtmp.appName
    const rtmpStreamKey = this.rtmp.streamKey === '' ? uuidv4() : this.rtmp.streamKey
    const rtmpServerSecret = this.rtmp.secret === '' ? false : this.rtmp.secret
    const expirationHours = this.rtmp.expirationHours || 4
    const rtmpServerURL = rtmpServer || `rtmp://${host}:${port}`
    const rtmpServerPath = `/${rtmpAppName}/${rtmpStreamKey}`

    const rtmpUrl = rtmpServerSecret
      ? this.generateRTMPUrl(rtmpServerURL, rtmpServerPath, rtmpServerSecret, expirationHours)
      : rtmpServerURL + rtmpServerPath

    logger.info('RTMP Url generated', rtmpUrl)
    return rtmpUrl
  }

  generateRTMPUrl(baseURL: string, streamPath: string, secretKey: string, expirationHours = 8) {
    const currentTime = Math.floor(Date.now() / 1000)
    const expirationTime = currentTime + expirationHours * 3600
    const hashValue = crypto.MD5(`${streamPath}-${expirationTime}-${secretKey}`).toString()
    const rtmpUrl = `${baseURL}${streamPath}?sign=${expirationTime}-${hashValue}`
    return rtmpUrl
  }

  // ####################################################
  // ROUTER
  // ####################################################

  createTheRouter() {
    const { mediaCodecs } = this.routerSettings
    this.worker
      .createRouter({
        mediaCodecs,
      })
      .then((router) => {
        this.router = router
        if (this.audioLevelObserverEnabled) {
          this.startAudioLevelObservation()
        }
        if (this.activeSpeakerObserverEnabled) {
          this.startActiveSpeakerObserver()
        }
        this.router.observer.on('close', () => {
          logger.info('---------------> Router is now closed as the last peer has left the room', {
            room: this.id,
          })
        })
      })
  }

  getRtpCapabilities() {
    return this.router?.rtpCapabilities
  }

  closeRouter() {
    this.router?.close()
    logger.debug('Close Room router', {
      routerId: this.router?.id,
      routerClosed: this.router?.closed,
    })
  }

  // ####################################################
  // PRODUCER AUDIO LEVEL OBSERVER
  // ####################################################

  async startAudioLevelObservation() {
    logger.debug('Start audioLevelObserver for signaling active speaker...')
    if (this.router) {
      this.audioLevelObserver = await this.router.createAudioLevelObserver({
        maxEntries: 1,
        threshold: -70,
        interval: 100,
      })

      this.audioLevelObserver.on('volumes', (volumes) => {
        this.sendActiveSpeakerVolume(volumes)
      })
      this.audioLevelObserver.on('silence', () => {
        // logger.debug('audioLevelObserver', { volume: 'silence' });
      })
    }
  }

  sendActiveSpeakerVolume(volumes: Array<{ producer: types.Producer; volume: number }>) {
    try {
      if (!Array.isArray(volumes) || volumes.length === 0) {
        throw new Error('Invalid volumes array')
      }

      if (Date.now() > this.audioLastUpdateTime + 100) {
        this.audioLastUpdateTime = Date.now()

        const { producer, volume } = volumes[0]!
        const audioVolume = Math.round(10 ** (volume / 70) * 10) // Scale volume to 1-10

        if (audioVolume > 1) {
          this.peers.forEach((peer) => {
            const { id, peerAudio, peerName } = peer
            peer.producers.forEach((peerProducer: types.Producer) => {
              if (peerProducer.id === producer.id && peerProducer.kind === 'audio' && peerAudio) {
                const data = {
                  peer_id: id,
                  peerName,
                  audioVolume,
                }
                // Uncomment the following line for debugging
                // logger.debug('Sending audio volume', data);
                this.sendToAll('audioVolume', data)
              }
            })
          })
        }
      }
    } catch (error: any) {
      logger.error('Error sending active speaker volume', error.message)
    }
  }

  addProducerToAudioLevelObserver(producer: types.RtpObserverAddRemoveProducerOptions) {
    if (this.audioLevelObserverEnabled) {
      this.audioLevelObserver?.addProducer(producer)
    }
  }

  // ####################################################
  // PRODUCER DOMINANT ACTIVE SPEAKER
  // ####################################################

  async startActiveSpeakerObserver() {
    if (this.router) {
      this.activeSpeakerObserver = await this.router.createActiveSpeakerObserver()
      this.activeSpeakerObserver.on('dominantspeaker', (dominantSpeaker) => {
        logger.debug('activeSpeakerObserver "dominantspeaker" event', dominantSpeaker.producer.id)
        this.peers.forEach((peer) => {
          const { id, peerAudio, peerName } = peer
          peer.producers.forEach((peerProducer) => {
            if (peerProducer.id === dominantSpeaker.producer.id && peerProducer.kind === 'audio' && peerAudio) {
              const data = {
                peer_id: id,
                peerName,
              }
              // logger.debug('Sending dominant speaker', data);
              this.sendToAll('dominantSpeaker', data)
            }
          })
        })
      })
    }
  }

  addProducerToActiveSpeakerObserver(producer: types.RtpObserverAddRemoveProducerOptions) {
    if (this.activeSpeakerObserverEnabled) {
      this.activeSpeakerObserver?.addProducer(producer)
    }
  }

  // ####################################################
  // ROOM MODERATOR
  // ####################################################

  updateRoomModeratorALL(data: Moderator) {
    this._moderator = data
    logger.debug('Update room moderator all data', this._moderator)
  }

  updateRoomModerator(data: KeyValue) {
    logger.debug('Update room moderator', data)
    switch (data.type) {
      case 'audio_cant_unmute': {
        this._moderator.audio_cant_unmute = data.status
        break
      }
      case 'audio_start_muted': {
        this._moderator.audio_start_muted = data.status
        break
      }
      case 'chat_cant_chatgpt': {
        this._moderator.chat_cant_chatgpt = data.status
        break
      }
      case 'chat_cant_privately': {
        this._moderator.chat_cant_privately = data.status
        break
      }
      case 'screen_cant_share': {
        this._moderator.screen_cant_share = data.status
        break
      }
      case 'video_cant_unhide': {
        this._moderator.video_cant_unhide = data.status
        break
      }
      case 'video_start_hidden': {
        this._moderator.video_start_hidden = data.status
        break
      }
      case 'video_start_privacy': {
        this._moderator.video_start_privacy = data.status
        break
      }
      default: {
        break
      }
    }
  }

  // ####################################################
  // PEERS
  // ####################################################

  addPeer(peer: Peer) {
    this.peers.set(peer.id, peer)
  }

  getPeer(socketId: string) {
    if (!this.peers.has(socketId)) return

    const peer = this.peers.get(socketId)

    return peer
  }

  getPeers() {
    return this.peers
  }

  getPeersCount() {
    return this.peers.size
  }

  getProducerListForPeer() {
    const producerList: KeyValue[] = []
    this.peers.forEach((peer) => {
      const { peerName, peerInfo } = peer
      peer.producers.forEach((producer: types.Producer) => {
        producerList.push({
          producer_id: producer.id,
          peerName,
          peerInfo,
          type: producer.appData.mediaType,
        })
      })
    })
    return producerList
  }

  async removePeer(socketId: string) {
    if (!this.peers.has(socketId)) return

    const peer = this.getPeer(socketId)
    peer?.close()

    this.peers.delete(socketId)

    if (this.getPeers().size === 0) {
      this.closeRouter()
    }
  }

  // ####################################################
  // WebRTC TRANSPORT
  // ####################################################

  async createWebRtcTransport(socketId: string) {
    if (!this.peers.has(socketId)) return
    const { maxIncomingBitrate } = config.mediasoup
    const { initialAvailableOutgoingBitrate, listenInfos } = this.webRtcTransport

    const webRtcTransportOptions = {
      ...(this.webRtcServerActive ? { webRtcServer: this.webRtcServer } : { listenInfos }),
      enableUdp: true,
      enableTcp: true,
      preferUdp: true,
      iceConsentTimeout: 20,
      initialAvailableOutgoingBitrate,
    } as types.WebRtcTransportOptions

    logger.debug('webRtcTransportOptions ----->', webRtcTransportOptions)

    const transport = await this.router?.createWebRtcTransport(webRtcTransportOptions)

    if (!transport) {
      throw new Error('Create WebRtc Transport failed!')
    }

    const { id, iceParameters, iceCandidates, dtlsParameters } = transport

    if (maxIncomingBitrate) {
      try {
        await transport.setMaxIncomingBitrate(maxIncomingBitrate)
      } catch {}
    }

    const peer = this.getPeer(socketId)!

    peer.addTransport(transport)

    logger.debug('Transport created', { transportId: id })

    const { peerName } = peer

    transport.on('icestatechange', (iceState) => {
      if (iceState === 'disconnected' || iceState === 'closed') {
        logger.debug('Transport closed "icestatechange" event', {
          peerName,
          transportId: id,
          iceState,
        })
        transport.close()
      }
    })

    transport.on('sctpstatechange', (sctpState) => {
      logger.debug('Transport "sctpstatechange" event', {
        peerName,
        transportId: id,
        sctpState,
      })
    })

    transport.on('dtlsstatechange', (dtlsState) => {
      if (dtlsState === 'failed' || dtlsState === 'closed') {
        logger.debug('Transport closed "dtlsstatechange" event', {
          peerName,
          transportId: id,
          dtlsState,
        })
        transport.close()
      }
    })

    transport.on('@close', () => {
      logger.debug('Transport closed', {
        peerName,
        transportId: transport.id,
      })
    })

    return {
      id,
      iceParameters,
      iceCandidates,
      dtlsParameters,
    }
  }

  async connectPeerTransport(socketId: string, transportId: string, dtlsParameters: types.DtlsParameters) {
    if (!this.peers.has(socketId)) return

    const peer = this.getPeer(socketId)

    await peer?.connectTransport(transportId, dtlsParameters)

    return '[Room|connectPeerTransport] done'
  }

  // ####################################################
  // PRODUCE
  // ####################################################

  async produce(
    socketId: string,
    producerTransportId: string,
    rtpParameters: types.RtpParameters,
    kind: types.MediaKind,
    type: string,
  ): Promise<string> {
    const peer = this.getPeer(socketId)
    const errorMsg = `Peer producer kind ${kind} with id ${producerTransportId} not found`

    if (!peer) {
      throw new Error(errorMsg)
    }

    const peerProducer = await peer.createProducer(producerTransportId, rtpParameters, kind, type)

    if (!peerProducer) {
      throw new Error(errorMsg)
    }

    const { peerName, peerInfo } = peer

    this.broadcast(socketId, 'newProducers', [
      {
        producerId: peerProducer.id,
        producerSocketId: socketId,
        peerName,
        peerInfo,
        type,
      },
    ])

    return peerProducer.id
  }

  closeProducer(socketId: string, producerId: string) {
    if (!this.peers.has(socketId)) return

    const peer = this.getPeer(socketId)

    peer?.closeProducer(producerId)
  }

  // ####################################################
  // CONSUME
  // ####################################################

  async consume(
    socketId: string,
    consumerTransportId: string,
    producerId: string,
    rtpCapabilities: types.RtpCapabilities,
  ) {
    if (!this.peers.has(socketId)) return

    if (
      !this.router?.canConsume({
        producerId,
        rtpCapabilities,
      })
    ) {
      logger.warn('Cannot consume', {
        socketId,
        consumerTransportId,
        producerId,
      })
      return
    }

    const peer = this.getPeer(socketId)!

    const peerConsumer = await peer.createConsumer(consumerTransportId, producerId, rtpCapabilities)

    if (!peerConsumer) {
      throw new Error(`Peer consumer with id ${consumerTransportId} not found`)
    }

    const { consumer, params } = peerConsumer

    const { id, kind } = consumer

    consumer.on('producerclose', () => {
      logger.debug('Consumer closed due to "producerclose" event')

      peer.removeConsumer(id)

      // Notify the client that consumer is closed
      this.send(socketId, 'consumerClosed', {
        consumerId: id,
        consumerKind: kind,
      })
    })

    return params
  }

  // ####################################################
  // HANDLE BANNED PEERS
  // ####################################################

  addBannedPeer(uuid: string) {
    if (!this.bannedPeers.includes(uuid)) {
      this.bannedPeers.push(uuid)
      logger.debug('Added to the banned list', {
        uuid,
        banned: this.bannedPeers,
      })
    }
  }

  isBanned(uuid: string) {
    return this.bannedPeers.includes(uuid)
  }

  // ####################################################
  // ROOM STATUS
  // ####################################################

  // GET
  isBroadcasting() {
    return this._isBroadcasting
  }
  getPassword() {
    return this._roomPassword
  }

  // BOOL
  isLocked() {
    return this._isLocked
  }
  isLobbyEnabled() {
    return this._isLobbyEnabled
  }
  isHostOnlyRecording() {
    return this._hostOnlyRecording
  }

  // SET
  setIsBroadcasting(status: boolean) {
    this._isBroadcasting = status
  }
  setLocked(status: boolean, password: null | string = null) {
    this._isLocked = status
    this._roomPassword = password
  }
  setLobbyEnabled(status: boolean) {
    this._isLobbyEnabled = status
  }
  setHostOnlyRecording(status: boolean) {
    this._hostOnlyRecording = status
  }

  // ####################################################
  // SENDER
  // ####################################################

  broadcast(socketId: string, action: string, data: KeyValue) {
    for (const otherId of [...this.peers.keys()].filter((id) => id !== socketId)) {
      this.send(otherId, action, data)
    }
  }

  sendTo(socketId: string, action: string, data: KeyValue) {
    for (const peerId of [...this.peers.keys()].filter((id) => id === socketId)) {
      this.send(peerId, action, data)
    }
  }

  sendToAll(action: string, data: KeyValue) {
    for (const peerId of this.peers.keys()) {
      this.send(peerId, action, data)
    }
  }

  send(socketId: string, action: string, data: KeyValue) {
    this.io.to(socketId).emit(action, data)
  }
}
