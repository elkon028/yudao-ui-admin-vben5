import type { types } from 'mediasoup-client'
import type { Socket } from 'socket.io-client'

import type { PeerType } from './'

import DetectRTC from 'detectrtc'
import * as mediasoupClient from 'mediasoup-client'
import { io } from 'socket.io-client'

import { consumerManager, producerManger, store } from './'
import { mediaType } from './constants'
import { isIPadDevice, isTabletDevice, sound, userAgent } from './utils'

// const query = useUrlSearchParams()

export class Client {
  declare socket: Socket

  roomId: string = ''
  peerId: string = ''
  peerName: string = ''
  isConnected: boolean = false

  declare device: types.Device
  declare producerTransport: types.Transport<types.AppData>
  declare consumerTransport: types.Transport<types.AppData>
  declare peers: Record<string, PeerType>

  _moderator: KeyValue = {}

  // 广播模式(一对多)
  isBroadcastingEnabled: boolean = false
  // 大厅模式允许您仅在主持人批准后才允许进入
  isLobbyEnabled: boolean = false

  isRulesActive: boolean = true

  init() {
    if (this.socket && this.socket.connected) {
      return
    }

    this.roomId = 'room-id-123'

    this.socket = io(import.meta.env.VITE_WEBRTC_URL, {
      transports: ['websocket'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      timeout: 20_000,
      autoConnect: true,
    })

    this.socket.on('connect', () => {
      console.log('Connected to server')
      this.peerId = this.socket.id!
      this.peerName = store.local.name
      store.local.peerId = this.peerId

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
    this.socket.on('removeMe', this.handleRemoveMe)
    this.socket.on('consumerClosed', this.handleConsumerClosed)
    this.socket.on('updatePeerInfo', this.handleUpdatePeerInfo)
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

      this.peers = room.peers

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
      store.isPresenter ? await this.startLocalMedia() : this.handleRoomBroadcasting()
    } else {
      await this.startLocalMedia()
    }
  }

  async handleRoomInfo(room: KeyValue) {
    console.log('07.0 ----> Room Survey', room.survey)
    console.log('07.0 ----> Room Leave Redirect', room.redirect)

    console.log('07.1 ----> peers', this.peers)

    for (const [_, peer] of Object.entries(this.peers)) {
      console.log('07.1 ----> peerId', peer.id, this.peerId)
      if (peer.id === this.peerId) {
        // ME
        console.log('07.1 ----> My Peer info', peer)
        store.isPresenter = peer.isPresenter || false
      } else {
        // 参与者 PARTICIPANTS
        console.log('07.1 ----> Remote Peer info', peer)
      }
    }

    console.log('07.2 ----> isPresenter', store.isPresenter)

    this.refreshParticipantsCount()
  }

  refreshParticipantsCount() {
    this.socket.emit('refreshParticipantsCount')
  }

  getPeerInfo() {
    return {
      roomId: this.roomId,
      peerId: this.socket.id,
      name: store.local.name,
      useHand: false,
      useAudio: store.local.useAudio,
      useVideo: store.local.useVideo,
      useScreen: store.local.useScreen,
      useRecording: store.local.useRecording,
      isPresenter: store.isPresenter,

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
            console.log('Consumer transport connection state changes', { state, id: this.consumerTransport.id })
            break
          }
        }
      })

      this.consumerTransport.on('icegatheringstatechange', (state) => {
        console.log('Consumer icegatheringstatechange', { state, id: this.consumerTransport.id })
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
      for (const { producerId, peerInfo, type } of data) {
        await consumerManager.consume(type, producerId, peerInfo)
      }
    }
  }

  async startLocalMedia() {
    console.log('08 ----> START LOCAL MEDIA...', store.local)
    if (store.local.useAudio) {
      console.log('09 ----> START AUDIO MEDIA')
      await producerManger.produce(mediaType.audio, store.local.speakerDeviceId)
    }

    if (store.local.useVideo) {
      console.log('10 ----> START VIDEO MEDIA')
      await producerManger.produce(mediaType.video, store.local.videoDeviceId)
    }
  }

  handleRoomBroadcasting() {
    console.log('07.4 ----> Room Broadcasting is currently active, and you are not the designated presenter')

    const mediaTypes = ['audio', 'video', 'screen']

    mediaTypes.forEach((type) => {
      const data = {
        type,
        roomId: this.roomId,
        peerId: this.peerId,
        peerName: this.peerName,
        isPresenter: store.isPresenter,
        status: false,
        broadcast: true,
      }
      this.socket.emit('updatePeerInfo', data)
    })
  }

  handleRemoveMe = (data: KeyValue) => {
    console.log('SocketOn Remove me:', data)
  }

  handleConsumerClosed = (data: KeyValue) => {
    const { peerId, consumerId, consumerKind } = data
    console.log('SocketOn Closing consumer', { consumerId, consumerKind })
    consumerManager.removeConsumer(peerId, consumerId, consumerKind)
  }

  handleUpdatePeerInfo = (data: KeyValue) => {
    console.log('SocketOn Peer info update:', data)
    this.updatePeerInfo(data.type, data.status, false, data.isPresenter)
  }

  updatePeerInfo(type: string, status: boolean, emit: boolean = true, presenter: boolean = false) {
    console.log('updatePeerInfo', { type, status, emit, presenter })
    switch (type) {
      case 'hand': {
        store.local.useHand = status
        if (status) {
          sound('raiseHand')
        }
        break
      }
      default: {
        break
      }
    }
    this.socket.emit('updatePeerInfo', {
      type,
      status,
      broadcast: true,
    })
  }

  emitCmd(cmd: KeyValue) {
    this.socket.emit('cmd', cmd)
  }

  exit(offline = false) {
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
        })
    }
  }

  exitRoom() {
    // 离开房间时断开所有连接 switchDisconnectAllOnLeave
    if (store.isPresenter) {
      this.ejectAllOnLeave()
    }
    this.exit()
  }

  ejectAllOnLeave() {
    this.emitCmd({
      type: 'ejectAll',
      broadcast: true,
    })
  }

  async switchAudio() {
    const producerExist = producerManger.producers.has(mediaType.audio)
    if (store.local.useAudio) {
      console.log('STOP AUDIO producerExist --->', producerExist)
      await (producerExist
        ? producerManger.pauseProducer(mediaType.audio)
        : producerManger.closeProducer(mediaType.audio))
    } else {
      console.log('START AUDIO producerExist --->', producerExist)
      await (producerExist
        ? producerManger.resumeProducer(mediaType.audio)
        : producerManger.produce(mediaType.audio, store.local.audioDeviceId))

      this.updatePeerInfo('audio', true)
    }
  }

  async switchVideo() {
    await (store.local.useVideo
      ? producerManger.closeProducer(mediaType.video)
      : producerManger.produce(mediaType.video, store.local.videoDeviceId))
  }

  switchScreen() {}
  switchMirror() {}
}
