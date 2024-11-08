import type { types } from 'mediasoup-client'
import type { Socket } from 'socket.io-client'

import DetectRTC from 'detectrtc'
import * as mediasoupClient from 'mediasoup-client'
import { io } from 'socket.io-client'

import { consumerManager, producerManger, store } from './'
import { _EVENTS, mediaType } from './constants'
import { isIPadDevice, isTabletDevice, userAgent } from './utils'

// const query = useUrlSearchParams()

export class Client {
  declare socket: Socket

  roomId: string = ''
  peerId: string = ''
  peerName: string = ''
  peers: Map<string, KeyValue> = new Map()
  isConnected: boolean = false
  eventListeners: Map<string, []> = new Map()

  declare device: types.Device
  declare producerTransport: types.Transport<types.AppData>
  declare consumerTransport: types.Transport<types.AppData>

  _moderator: KeyValue = {}

  // 广播模式(一对多)
  isBroadcastingEnabled: boolean = false
  // 大厅模式允许您仅在主持人批准后才允许进入
  isLobbyEnabled: boolean = false

  isRulesActive: boolean = true
  isPresenter: boolean = true

  declare localVideoStream: MediaStream

  peerInfo: KeyValue = {}

  init() {
    this.socket = io(import.meta.env.VITE_WEBRTC_URL, {
      transports: ['websocket'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      timeout: 20_000,
      autoConnect: true,
    })

    this.roomId = 'room-id-123'
    this.peerName = store.local.peerName

    this.socket.on('connect', () => {
      console.log('Connected to server')
      this.peerId = this.socket.id!

      Object.keys(_EVENTS).forEach((evt) => {
        this.eventListeners.set(evt, [])
      })

      this.createRoom(this.roomId).then(async () => {
        console.log('Room created')
        this.initSockets()
        await this.joinRoom(this.getPeerInfo())
        this.isConnected = true
      })
    })

    this.socket.on('disconnect', () => {
      console.log('Disconnected from server')
      this.isConnected = false
      this.exit(true)
      // this.stopRecording()
    })
  }

  async request(type: string, data: KeyValue = {}): Promise<any> {
    return new Promise((resolve, reject) => {
      this.socket.emit(type, data, (event: any) => {
        if (event.code) {
          reject(event)
        } else {
          resolve(event.data)
        }
      })
    })
  }

  initSockets() {
    this.socket.on('newProducers', this.handleNewProducers)
  }

  async createRoom(roomId: string) {
    return this.request('createRoom', { roomId }).catch((error) => {
      console.log('Create room:', error)
    })
  }

  async joinRoom(data: KeyValue) {
    try {
      const room: KeyValue = await this.request('joinRoom', data)

      console.log('##### JOIN ROOM #####')

      this.peers = new Map(room.peers)
      await this.joinAllowed(room)
    } catch (error) {
      console.error('Join error:', error)
    }
  }

  async joinAllowed(room: KeyValue) {
    console.log('07 ----> Join Room allowed')
    await this.handleRoomInfo(room)
    const { rtpCapabilities } = await this.request('getRouterRtpCapabilities')
    console.log('07.2 ----> Get Router Rtp Capabilities', rtpCapabilities)
    rtpCapabilities.headerExtensions = rtpCapabilities.headerExtensions.filter(
      (ext: KeyValue) => ext.uri !== 'urn:3gpp:video-orientation',
    )
    await this.loadDevice(rtpCapabilities)
    await this.initTransports(this.device)
    // ###################################
    this.socket.emit('getProducers')
    // ###################################
    if (this.isBroadcastingEnabled) {
      this.isPresenter ? await this.startLocalMedia() : this.handleRoomBroadcasting()
    } else {
      await this.startLocalMedia()
    }
  }

  async handleRoomInfo(room: KeyValue) {
    console.log('07.0 ----> Room Survey', room.survey)
    console.log('07.0 ----> Room Leave Redirect', room.redirect)

    for (const id of this.peers.keys()) {
      const peer: KeyValue = this.peers.get(id)!
      if (peer.id === this.peerId) {
        // ME
        console.log('07.1 ----> My Peer info', peer)

        // Handle Room moderator rules
        if (room.moderator && (!this.isRulesActive || !this.isPresenter)) {
          console.log('07.2 ----> ROOM MODERATOR', room.moderator)
          const {
            video_start_privacy,
            audio_start_muted,
            video_start_hidden,
            audio_cant_unmute,
            video_cant_unhide,
            screen_cant_share,
            chat_cant_privately,
            chat_cant_chatgpt,
          } = room.moderator

          store.moderator.video_start_privacy = video_start_privacy
          store.moderator.audio_start_muted = audio_start_muted
          store.moderator.video_start_hidden = video_start_hidden
          store.moderator.audio_cant_unmute = audio_cant_unmute
          store.moderator.video_cant_unhide = video_cant_unhide
          store.moderator.screen_cant_share = screen_cant_share
          store.moderator.chat_cant_privately = chat_cant_privately
          store.moderator.chat_cant_chatgpt = chat_cant_chatgpt

          if (store.moderator.video_start_privacy) {
            this.peerInfo.peerVideoPrivacy = true
            this.emitCmd({
              type: 'privacy',
              peerId: this.peerId,
              active: true,
              broadcast: true,
            })
          }
          if (store.moderator.audio_start_muted && store.moderator.video_start_hidden) {
            // this.userLog('warning', 'The Moderator disabled your audio and video', 'top-end')
          } else {
            if (store.moderator.audio_start_muted && !store.moderator.video_start_hidden) {
              // this.userLog('warning', 'The Moderator disabled your audio', 'top-end')
            }
            if (!store.moderator.audio_start_muted && store.moderator.video_start_hidden) {
              // this.userLog('warning', 'The Moderator disabled your video', 'top-end')
            }
          }
          // store.moderator.audio_cant_unmute ? hide(tabAudioDevicesBtn) : show(tabAudioDevicesBtn)
          // store.moderator.video_cant_unhide ? hide(tabVideoDevicesBtn) : show(tabVideoDevicesBtn)
        }

        // There is polls
        if (room.thereIsPolls) {
          this.socket.emit('updatePoll')
        }
      } else {
        // 参与者 PARTICIPANTS
        console.log('07.1 ----> Remote Peer info', peer)
      }
    }

    this.refreshParticipantsCount()
  }

  refreshParticipantsCount() {
    this.socket.emit('refreshParticipantsCount')
  }

  handleRecordingAction(data: KeyValue) {
    console.log('07.2 ----> Recording Action', data)
  }

  getPeerInfo() {
    return {
      roomId: this.roomId,
      peerId: this.socket.id,
      peerName: store.local.peerName,
      peerHand: false,
      peerPresenter: store.local.isPresenter,
      peerAudio: store.local.isAudioAllowed,
      peerVideo: store.local.isVideoAllowed,
      peerScreen: store.local.isScreenAllowed,
      peerRecording: store.local.isRecording,
      peerVideoPrivacy: store.local.isVideoPrivacyActive,

      isDesktopDevice: !DetectRTC.isMobileDevice && !isTabletDevice && !isIPadDevice,
      isMobileDevice: DetectRTC.isMobileDevice,
      isTabletDevice,
      isIPadDevice,
      osName: DetectRTC.osName,
      osVersion: DetectRTC.osVersion,
      browserName: DetectRTC.browser.name,
      browserVersion: DetectRTC.browser.version,
      userAgent,
    }
  }

  async loadDevice(routerRtpCapabilities: types.RtpCapabilities) {
    console.log('07.3 ----> Load Device')
    try {
      this.device = new mediasoupClient.Device()
    } catch (error: any) {
      if (error.name === 'UnsupportedError') {
        console.error('Browser not supported')
      } else {
        console.error('Browser not supported:', error)
      }
    }
    await this.device.load({ routerRtpCapabilities })
  }

  async initTransports(device: types.Device) {
    // ####################################################
    // PRODUCER TRANSPORT
    // ####################################################
    try {
      const producerTransportData: types.TransportOptions = await this.request('createWebRtcTransport', {
        forceTcp: false,
        rtpCapabilities: device.rtpCapabilities,
      })

      producerTransportData.proprietaryConstraints = { optional: [{ googDscp: true }] }

      this.producerTransport = device.createSendTransport(producerTransportData)

      console.info('07.4 producerTransportData ---->', {
        producerTransportId: this.producerTransport.id,
        producerTransportData,
      })

      this.producerTransport.on('connect', async ({ dtlsParameters }, callback, errback) => {
        try {
          await this.request('connectTransport', {
            transportId: this.producerTransport.id,
            dtlsParameters,
          })
          callback()
        } catch (error: any) {
          errback(error)
        }
      })

      this.producerTransport.on('produce', async ({ kind, appData, rtpParameters }, callback, errback) => {
        console.log('Going to produce', { kind, appData, rtpParameters })
        try {
          const { producerId } = await this.request('produce', {
            kind,
            appData,
            rtpParameters,
            producerTransportId: this.producerTransport.id,
          })
          callback({ id: producerId })
        } catch (error: any) {
          errback(error)
        }
      })

      this.producerTransport.on('connectionstatechange', (state) => {
        switch (state) {
          case 'connected': {
            console.log('Producer Transport connected', { id: this.producerTransport.id })
            break
          }
          case 'connecting': {
            console.log('Producer Transport connecting...')
            break
          }
          case 'disconnected': {
            console.log('Producer Transport disconnected', { id: this.producerTransport.id })

            this.restartIce()
            ElMessage.error('Network connection may have dropped or changed (Restarted ICE)')
            break
          }
          case 'failed': {
            console.warn('Producer Transport failed', { id: this.producerTransport.id })

            this.producerTransport.close()
            ElMessage.error('Producer Transport failed, Check Your Network Connectivity')
            break
          }
          default: {
            console.log('Producer transport connection state changes', {
              state,
              id: this.producerTransport.id,
            })
            break
          }
        }
      })

      this.producerTransport.on('icegatheringstatechange', (state) => {
        console.log('Producer icegatheringstatechange', {
          state,
          id: this.producerTransport.id,
        })
      })
    } catch (error: any) {
      console.error('Error creating producer transport', error)
      return
    }

    // ####################################################
    // CONSUMER TRANSPORT
    // ####################################################
    try {
      const consumerTransportData: types.TransportOptions = await this.request('createWebRtcTransport', {
        forceTcp: false,
      })

      this.consumerTransport = device.createRecvTransport(consumerTransportData)

      console.info('07.5 consumerTransportData ---->', {
        consumerTransportId: this.consumerTransport.id,
        consumerTransportData,
      })

      this.consumerTransport.on('connect', async ({ dtlsParameters }, callback, errback) => {
        try {
          await this.request('connectTransport', {
            transportId: this.consumerTransport.id,
            dtlsParameters,
          })
          callback()
        } catch (error: any) {
          errback(error)
        }
      })

      this.consumerTransport.on('connectionstatechange', (state) => {
        switch (state) {
          case 'connected': {
            console.log('Consumer Transport connected', { id: this.consumerTransport.id })
            break
          }
          case 'connecting': {
            console.log('Consumer Transport connecting...')
            break
          }
          case 'disconnected': {
            console.log('Consumer Transport disconnected', { id: this.consumerTransport.id })
            this.restartIce()
            ElMessage.error('Network connection may have dropped or changed (Restarted ICE)')
            break
          }
          case 'failed': {
            console.warn('Consumer Transport failed', { id: this.consumerTransport.id })
            this.consumerTransport.close()
            ElMessage.error('Consumer Transport failed, Check Your Network Connectivity')
            break
          }
          default: {
            console.log('Consumer transport connection state changes', {
              state,
              id: this.consumerTransport.id,
            })
            break
          }
        }
      })

      this.consumerTransport.on('icegatheringstatechange', (state) => {
        console.log('Consumer icegatheringstatechange', {
          state,
          id: this.consumerTransport.id,
        })
      })
    } catch (error: any) {
      console.error('Error creating consumer transport', error)
    }
  }

  async restartIce() {
    console.log('Restart ICE...')
    try {
      if (this.producerTransport) {
        const iceParameters: types.IceParameters = await this.request('restartIce', {
          transportId: this.producerTransport.id,
        })

        console.log('Restarting producer transport ICE', iceParameters)

        await this.producerTransport.restartIce({ iceParameters })
      }

      if (this.consumerTransport) {
        const iceParameters: types.IceParameters = await this.request('restartIce', {
          transportId: this.consumerTransport.id,
        })

        console.log('Restarting consumer transport ICE', iceParameters)

        await this.consumerTransport.restartIce({ iceParameters })
      }
      console.log('Restart ICE done')
    } catch (error) {
      console.error('Restart ICE error', error)
    }
  }

  // handle
  handleNewProducers = async (data: KeyValue[]) => {
    if (data.length > 0) {
      console.log('SocketOn New producers', data)
      for (const { producerId, peerName, peerInfo, type } of data) {
        await consumerManager.consume(producerId, peerName, peerInfo, type)
      }
    }
  }

  async attachMediaStream(id: string, type: string, stream: MediaStream, who: string) {
    let track
    const consumerStream = new MediaStream()
    if ([mediaType.audio, mediaType.screen].includes(type)) {
      track = stream.getAudioTracks()[0]!
      consumerStream.addTrack(track)
    }

    console.log(`${who} Success attached media ${type}`, id)
    return consumerStream
  }

  async startLocalMedia() {
    console.log('08 ----> START LOCAL MEDIA...', store.local)
    if (store.local.isAudioAllowed) {
      console.log('09 ----> START AUDIO MEDIA')
      await producerManger.produce(mediaType.audio, store.local.speakerDeviceId)
    }

    if (store.local.isVideoAllowed) {
      console.log('10 ----> START VIDEO MEDIA')
      await producerManger.produce(mediaType.video, store.local.videoDeviceId)
    }
  }

  handleRoomBroadcasting() {
    console.log('07.4 ----> Room Broadcasting is currently active, and you are not the designated presenter')

    this.peerInfo.peerAudio = false
    this.peerInfo.peerVideo = false
    this.peerInfo.peerScreen = false

    const mediaTypes = ['audio', 'video', 'screen']

    mediaTypes.forEach((type) => {
      const data = {
        type,
        roomId: this.roomId,
        peerId: this.peerId,
        peerName: this.peerName,
        peerPresenter: this.isPresenter,
        status: false,
        broadcast: true,
      }
      this.socket.emit('updatePeerInfo', data)
    })
  }

  event(evt: string) {
    if (this.eventListeners.has(evt)) {
      this.eventListeners.get(evt)?.forEach((callback: Fn) => callback())
    }
  }

  emitCmd(cmd: KeyValue) {
    this.socket.emit('cmd', cmd)
  }

  exit(offline = false) {
    // if (this.rtmpFilestreamer) this.stopRTMP()
    // if (this.rtmpUrlstreamer) this.stopRTMPfromURL()

    const clean = () => {
      this.isConnected = false
      if (this.consumerTransport) this.consumerTransport.close()
      if (this.producerTransport) this.producerTransport.close()
      this.socket.off('disconnect')
      this.socket.off('newProducers')
      this.socket.off('consumerClosed')
    }

    if (offline) {
      clean()
    } else {
      this.request('exitRoom')
        .then((e) => console.log('Exit Room', e))
        .catch((error) => console.warn('Exit Room', error))
        .finally(() => {
          clean()
          this.event(_EVENTS.exitRoom)
        })
    }
  }

  exitRoom() {
    // 离开房间时断开所有连接 switchDisconnectAllOnLeave
    if (this.isPresenter) {
      this.ejectAllOnLeave()
    }
    this.exit()
  }

  ejectAllOnLeave() {
    const cmd = {
      type: 'ejectAll',
      peerName: this.peerName,
      // peerUuid: this.peerUuid,
      broadcast: true,
    }
    this.emitCmd(cmd)
  }
}
