import fs from 'node:fs'
import { v4 as uuidv4 } from 'uuid'
import * as utils from '@/utils'

import { Injectable, Logger } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { WebSocketServer, WsException } from '@nestjs/websockets'
import { instanceToPlain } from 'class-transformer'
import { Server } from 'socket.io'
import { types } from 'mediasoup'

import { RtmpFile, RtmpUrl } from '../rtmp'
import { PeerService } from '../peer.service'

@Injectable()
export class Room {
  @WebSocketServer()
  server: Server

  private readonly logger = new Logger(`SFU-${Room.name}`)

  id: string
  rtmpUrlStreamer: null | RtmpUrl
  rtmpFileStreamer: null | RtmpFile

  worker: types.Worker<types.AppData>
  webRtcServer: unknown
  webRtcServerActive: boolean
  audioLevelObserver: null | types.AudioLevelObserver
  audioLevelObserverEnabled: boolean
  audioLastUpdateTime: number
  activeSpeakerObserverEnabled: boolean
  activeSpeakerObserver: types.ActiveSpeakerObserver
  _isBroadcasting: boolean
  _isLocked: boolean
  _isLobbyEnabled: boolean
  _roomPassword: string
  _hostOnlyRecording: boolean
  recording: { recSyncServerEndpoint: any; recSyncServerRecording: any }
  _moderator: Moderator
  survey: any
  redirect: any
  videoAIEnabled: boolean
  peers: Map<string, PeerService>
  bannedPeers: any[]
  webRtcTransport: KeyValue
  router: types.Router
  routerSettings: KeyValue
  rtmp: any
  polls: any[]

  constructor(
    private configService: ConfigService,
    private rtmpFile: RtmpFile,
    private rtmpUrl: RtmpUrl,
  ) {}

  create(roomId: string, worker: types.Worker) {
    const mediasoupConfig = this.configService.get('mediasoup')
    const recordingConfig = this.configService.get('recording')
    const surveyConfig = this.configService.get('survey')
    const redirectConfig = this.configService.get('redirect')
    const heygenConfig = this.configService.get('heygen')

    this.id = roomId
    this.worker = worker

    this.audioLastUpdateTime = 0

    this.webRtcServer = worker.appData.webRtcServer
    this.routerSettings = mediasoupConfig.router
    this.webRtcTransport = mediasoupConfig.webRtcTransport
    this.webRtcServerActive = mediasoupConfig.webRtcServerActive

    this.audioLevelObserverEnabled = mediasoupConfig.audioLevelObserverEnabled
    this.activeSpeakerObserverEnabled = mediasoupConfig.activeSpeakerObserverEnabled
    // ##########################
    this._isBroadcasting = false
    // ##########################
    this._isLocked = false
    this._isLobbyEnabled = false
    this._roomPassword = null
    this._hostOnlyRecording = false
    // ##########################
    this.recording = {
      recSyncServerRecording: recordingConfig.enabled || false,
      recSyncServerEndpoint: recordingConfig.endpoint || '',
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
    this.survey = surveyConfig
    this.redirect = redirectConfig
    this.videoAIEnabled = heygenConfig.enabled || false
    this.peers = new Map()
    this.bannedPeers = []

    this.router = null

    this.createTheRouter()

    // RTMP configuration
    this.rtmpFileStreamer = null
    this.rtmpUrlStreamer = null
    this.rtmp = this.configService.get('rtmp') || false

    // Polls
    this.polls = []

    return this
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
      peers: [...this.peers].map(peer => instanceToPlain(peer)),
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
    return polls.map(poll => {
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
    const folderPath = utils.resolvePath(`../${dir}`)
    this.logger.debug('[getRTMP] Files from dir', folderPath)

    try {
      // Create dir if not exists
      if (!fs.existsSync(folderPath)) {
        this.logger.debug('[getRTMP] Dir not exists going to create', folderPath)
        fs.mkdirSync(folderPath, { recursive: true })
      }
      const files = fs.readdirSync(folderPath)
      this.logger.log('[getRTMP] Files', files)
      return files
    } catch (error: any) {
      this.logger.error(`[getRTMP] Error reading directory: ${error.message}`)
      return []
    }
  }

  async startRTMP(socketId: string, room: Room, host = 'localhost', port = 1935, file = '../rtmp/BigBuckBunny.mp4') {
    if (!this.rtmp || !this.rtmp.enabled) {
      this.logger.debug('[startRTMP] Server is not enabled or missing the config')
      return false
    }

    if (this.rtmpFileStreamer) {
      this.logger.debug('[startRTMP] Already in progress')
      return false
    }

    const inputFilePath = utils.resolvePath(file)

    if (!fs.existsSync(inputFilePath)) {
      this.logger.error(`[startRTMP] File not found: ${inputFilePath}`)
      return false
    }

    this.logger.debug('[startRTMP] Read all stream from file', inputFilePath)
    this.rtmpFileStreamer = this.rtmpFile.create(socketId, room)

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
      this.logger.debug('[stopRTMP] Server is not enabled or missing the config')
      return false
    }
    if (this.rtmpFileStreamer) {
      await this.rtmpFileStreamer.stop()
      this.rtmpFileStreamer = null
      this.logger.debug('[stopRTMP] Streamer Stopped successfully!')
      return true
    } else {
      this.logger.debug('[stopRTMP] No process to stop')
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
      this.logger.debug('[startRTMPfromURL] Server is not enabled or missing the config')
      return false
    }

    if (this.rtmpUrlStreamer) {
      this.logger.debug('[startRTMPfromURL] Already in progress')
      return false
    }

    this.logger.debug('[startRTMPfromURL] Input video URL', inputVideoURL)

    this.rtmpUrlStreamer = this.rtmpUrl.create(socketId, room)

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
      this.logger.debug('[stopRTMPfromURL] Server is not enabled or missing the config')
      return false
    }
    if (this.rtmpUrlStreamer) {
      await this.rtmpUrlStreamer.stop()
      this.rtmpUrlStreamer = null
      this.logger.debug('[stopRTMPfromURL] Streamer Stopped successfully!')
      return true
    } else {
      this.logger.debug('[stopRTMPfromURL] No process to stop')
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

    this.logger.log('RTMP Url generated', rtmpUrl)
    return rtmpUrl
  }

  generateRTMPUrl(baseURL: string, streamPath: string, secretKey: string, expirationHours = 8) {
    const currentTime = Math.floor(Date.now() / 1000)
    const expirationTime = currentTime + expirationHours * 3600
    const hashValue = utils.MD5(`${streamPath}-${expirationTime}-${secretKey}`).toString()
    const rtmpUrl = `${baseURL}${streamPath}?sign=${expirationTime}-${hashValue}`
    return rtmpUrl
  }

  // ####################################################
  // ROUTER
  // ####################################################

  createTheRouter() {
    const { mediaCodecs } = this.routerSettings
    this.worker.createRouter({ mediaCodecs }).then(router => {
      this.router = router
      if (this.audioLevelObserverEnabled) {
        this.startAudioLevelObservation()
      }
      if (this.activeSpeakerObserverEnabled) {
        this.startActiveSpeakerObserver()
      }
      this.router.observer.on('close', () => {
        this.logger.log('---------------> Router is now closed as the last peer has left the room', {
          roomId: this.id,
        })
      })
    })
  }

  getRtpCapabilities() {
    return this.router.rtpCapabilities
  }

  closeRouter() {
    this.router.close()
    this.logger.debug('Close Room router', {
      routerId: this.router.id,
      routerClosed: this.router?.closed,
    })
  }

  // ####################################################
  // PRODUCER AUDIO LEVEL OBSERVER
  // ####################################################

  async startAudioLevelObservation() {
    this.logger.debug('Start audioLevelObserver for signaling active speaker...')
    if (this.router) {
      this.audioLevelObserver = await this.router.createAudioLevelObserver({
        maxEntries: 1,
        threshold: -70,
        interval: 100,
      })

      this.audioLevelObserver.on('volumes', volumes => {
        this.sendActiveSpeakerVolume(volumes)
      })
      this.audioLevelObserver.on('silence', () => {
        // this.logger.debug('audioLevelObserver', { volume: 'silence' });
      })
    }
  }

  sendActiveSpeakerVolume(volumes: Array<{ producer: types.Producer; volume: number }>) {
    try {
      if (!Array.isArray(volumes) || volumes.length === 0) {
        throw new WsException('Invalid volumes array')
      }

      if (Date.now() > this.audioLastUpdateTime + 100) {
        this.audioLastUpdateTime = Date.now()

        const { producer, volume } = volumes[0]
        const audioVolume = Math.round(10 ** (volume / 70) * 10) // Scale volume to 1-10

        if (audioVolume > 1) {
          this.peers.forEach(peer => {
            const { id, peerAudio, peerName } = peer
            if (peerAudio) {
              peer.producers.forEach((peerProducer: types.Producer) => {
                if (peerProducer.id === producer.id && peerProducer.kind === 'audio') {
                  const data = {
                    peerId: id,
                    peerName,
                    audioVolume,
                  }
                  // Uncomment the following line for debugging
                  // this.logger.debug('Sending audio volume', data);
                  this.sendToAll('audioVolume', data)
                }
              })
            }
          })
        }
      }
    } catch (error: any) {
      this.logger.error('Error sending active speaker volume', error.message)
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
      this.activeSpeakerObserver.on('dominantspeaker', dominantSpeaker => {
        this.logger.debug('activeSpeakerObserver "dominantspeaker" event', dominantSpeaker.producer.id)
        this.peers.forEach(peer => {
          const { id, peerAudio, peerName } = peer
          if (peerAudio) {
            peer.producers.forEach(peerProducer => {
              if (peerProducer.id === dominantSpeaker.producer.id && peerProducer.kind === 'audio') {
                const data = {
                  peer_id: id,
                  peerName,
                }
                // this.logger.debug('Sending dominant speaker', data);
                this.sendToAll('dominantSpeaker', data)
              }
            })
          }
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
    this.logger.debug('Update room moderator all data', this._moderator)
  }

  updateRoomModerator(data: KeyValue) {
    this.logger.debug('Update room moderator', data)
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

  addPeer(peer: PeerService) {
    this.peers.set(peer.id, peer)
  }

  getPeer(socketId: string): PeerService | undefined {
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
    this.peers.forEach(peer => {
      const { peerName, peerInfo } = peer
      peer.producers.forEach((producer: types.Producer) => {
        producerList.push({
          producerId: producer.id,
          peerName,
          peerInfo,
          type: producer.appData.mediaType,
        })
      })
    })
    return producerList
  }

  async removePeer(socketId: string) {
    const peer = this.getPeer(socketId)
    if (!peer) return

    peer.close()

    this.peers.delete(socketId)

    if (this.getPeers().size === 0) {
      this.closeRouter()
    }
  }

  // ####################################################
  // WebRTC TRANSPORT
  // ####################################################

  async createWebRtcTransport(socketId: string) {
    const peer = this.getPeer(socketId)
    if (!peer) return

    const { maxIncomingBitrate } = this.configService.get('mediasoup')
    const { initialAvailableOutgoingBitrate, listenInfos } = this.webRtcTransport

    const webRtcTransportOptions = {
      ...(this.webRtcServerActive ? { webRtcServer: this.webRtcServer } : { listenInfos }),
      enableUdp: true,
      enableTcp: true,
      preferUdp: true,
      iceConsentTimeout: 20,
      initialAvailableOutgoingBitrate,
    } as types.WebRtcTransportOptions

    this.logger.debug('webRtcTransportOptions ----->', webRtcTransportOptions)

    const transport = await this.router.createWebRtcTransport(webRtcTransportOptions)

    if (!transport) {
      throw new WsException('Create WebRtc Transport failed!')
    }

    const { id, iceParameters, iceCandidates, dtlsParameters } = transport

    if (maxIncomingBitrate) {
      try {
        await transport.setMaxIncomingBitrate(maxIncomingBitrate)
      } catch {}
    }

    peer.addTransport(transport)

    this.logger.debug('Transport created', { transportId: id })

    const { peerName } = peer

    transport.on('icestatechange', iceState => {
      if (iceState === 'disconnected' || iceState === 'closed') {
        this.logger.debug('Transport closed "icestatechange" event', {
          peerName,
          transportId: id,
          iceState,
        })
        transport.close()
      }
    })

    transport.on('sctpstatechange', sctpState => {
      this.logger.debug('Transport "sctpstatechange" event', {
        peerName,
        transportId: id,
        sctpState,
      })
    })

    transport.on('dtlsstatechange', dtlsState => {
      if (dtlsState === 'failed' || dtlsState === 'closed') {
        this.logger.debug('Transport closed "dtlsstatechange" event', {
          peerName,
          transportId: id,
          dtlsState,
        })
        transport.close()
      }
    })

    transport.on('@close', () => {
      this.logger.debug('Transport closed', {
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
    const peer = this.getPeer(socketId)
    if (!peer) return

    await peer.connectTransport(transportId, dtlsParameters)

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
      throw new WsException(errorMsg)
    }

    const peerProducer = await peer.createProducer(producerTransportId, rtpParameters, kind, type)

    if (!peerProducer) {
      throw new WsException(errorMsg)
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
    const peer = this.getPeer(socketId)
    if (!peer) return

    if (
      !this.router?.canConsume({
        producerId,
        rtpCapabilities,
      })
    ) {
      this.logger.warn('Cannot consume', {
        socketId,
        consumerTransportId,
        producerId,
      })
      return
    }

    const peerConsumer = await peer.createConsumer(consumerTransportId, producerId, rtpCapabilities)

    if (!peerConsumer) {
      throw new WsException(`Peer consumer with id ${consumerTransportId} not found`)
    }

    const { consumer, params } = peerConsumer

    const { id, kind } = consumer

    consumer.on('producerclose', () => {
      this.logger.debug('Consumer closed due to "producerclose" event')

      peer.closeConsumer(id)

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

  addBannedPeer(socketId: string) {
    if (!this.bannedPeers.includes(socketId)) {
      this.bannedPeers.push(socketId)
      this.logger.debug('Added to the banned list', {
        socketId,
        banned: this.bannedPeers,
      })
    }
  }

  isBanned(socketId: string) {
    return this.bannedPeers.includes(socketId)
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
    for (const otherId of [...this.peers.keys()].filter(id => id !== socketId)) {
      this.send(otherId, action, data)
    }
  }

  sendTo(socketId: string, action: string, data: KeyValue) {
    for (const peerId of [...this.peers.keys()].filter(id => id === socketId)) {
      this.send(peerId, action, data)
    }
  }

  sendToAll(action: string, data: KeyValue) {
    for (const peerId of this.peers.keys()) {
      this.send(peerId, action, data)
    }
  }

  send(socketId: string, action: string, data: KeyValue) {
    console.log(this.server)
    this.server.to(socketId).emit(action, data)
  }
}
