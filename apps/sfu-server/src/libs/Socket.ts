import type { Socket } from 'socket.io'

import axios from 'axios'
import { Server } from 'socket.io'

import config from '../config'
import authHost from './AuthHost'
import useChatGPT from './ChatGPT'
import Logger from './Logger'
import * as nodemailer from './Mailer'
import Peer from './Peer'
import Request from './Request'
import Room from './Room'
import roomManager from './RoomManager'
import rtmpManager from './RtmpManager'
import { decodeToken, getSocketIp, isPeerPresenter, isValidFileName, isValidHttpURL, isValidToken } from './utils'
import * as Validator from './Validator'
import workerManager from './WorkerManager'
import checkXSS from './XSS'

const io = new Server()
const logger = new Logger('Socket.io')
const presenters: KeyValue = {}

const chatGPT = useChatGPT()

io.on('connection', (socket: Socket) => {
  socket.on('clientError', (error) => {
    try {
      logger.error('Client error', error.message)
      socket.disconnect(true)
    } catch (error: any) {
      logger.error('Error handling Client error', error.message)
    }
  })

  socket.on('error', (error) => {
    try {
      logger.error('Socket error', error.message)
      socket.disconnect(true)
    } catch (error: any) {
      logger.error('Error handling socket error', error.message)
    }
  })

  socket.on('createRoom', async ({ roomId }, callback) => {
    socket.roomId = roomId

    if (roomManager.roomList.has(socket.roomId)) {
      callback({ error: 'already exists' })
    } else {
      logger.debug('Created room', { roomId: socket.roomId })
      const worker = await workerManager.getMediasoupWorker()
      roomManager.roomList.set(socket.roomId, new Room(socket.roomId, worker, io))
      callback({ roomId: socket.roomId })
    }
  })

  socket.on('join', async (dataObject, callback) => {
    if (!roomManager.roomExists(socket)) {
      return callback({
        error: 'Room does not exist',
      })
    }

    // Get peer IPv4 (::1 Its the loopback address in ipv6, equal to 127.0.0.1 in ipv4)
    const peerIp = getSocketIp(socket)

    // Get peer Geo Location
    if (config.IPLookup.enabled && peerIp) {
      dataObject.peerGeo = await Request.getPeerGeoLocation(peerIp)
    }

    const data = checkXSS(dataObject)

    logger.info('User joined', data)

    if (!Validator.isValidRoomName(socket.roomId)) {
      logger.warn('[Join] - Invalid room name', socket.roomId)
      return callback('invalid')
    }

    const room = roomManager.getRoom(socket)
    if (room) {
      const { peerName, peerId, peerUUID, peerToken, osName, osVersion, browserName, browserVersion } = data.peerInfo

      let isPresenter = true

      // User Auth required or detect token, we check if peer valid
      if (config.host.userAuth || peerToken) {
        // Check JWT
        if (peerToken) {
          try {
            const validToken = await isValidToken(peerToken)

            if (!validToken) {
              logger.warn('[Join] - Invalid token', peerToken)
              return callback('unauthorized')
            }

            const { username, password, presenter } = checkXSS(decodeToken(peerToken))

            const isPeerValid = await Request.isAuthPeer(username, password)

            if (!isPeerValid) {
              // redirect peer to login page
              logger.warn('[Join] - Invalid peer not authenticated', isPeerValid)
              return callback('unauthorized')
            }

            isPresenter =
              presenter === '1' || presenter === 'true' || (config.presenters.joinFirst && room.getPeers().size === 0)

            logger.debug('[Join] - HOST PROTECTED - USER AUTH check peer', {
              ip: peerIp,
              peerUsername: username,
              peerPassword: password,
              peerValid: isPeerValid,
              peerPresenter: isPresenter,
            })
          } catch (error: any) {
            logger.error('[Join] - JWT error', {
              error: error.message,
              token: peerToken,
            })
            return callback('unauthorized')
          }
        } else {
          if (!config.host.usersFromDb) return callback('unauthorized')
        }

        if (!config.host.usersFromDb) {
          const roomAllowedForUser = Request.isRoomAllowedForUser('[Join]', peerName, room.id)
          if (!roomAllowedForUser) {
            logger.warn('[Join] - Room not allowed for this peer', { peerName, roomId: room.id })
            return callback('notAllowed')
          }
        }
      }

      // check if banned...
      if (room.isBanned(peerUUID)) {
        logger.info('[Join] - peer is banned!', {
          roomId: data.roomId,
          peer: {
            name: peerName,
            uuid: peerUUID,
            osName,
            osVersion,
            browserName,
            browserVersion,
          },
        })
        return callback('isBanned')
      }

      room.addPeer(new Peer(socket.id, data))

      const activeRooms = roomManager.getActiveRooms()

      logger.info('[Join] - current active rooms', activeRooms)

      const activeStreams = rtmpManager.getRTMPActiveStreams()

      logger.info('[Join] - current active RTMP streams', activeStreams)
      if (socket.roomId && !(socket.roomId in presenters)) {
        presenters[socket.roomId] = {}
      }

      // Set the presenters
      const presenter = {
        peerIp,
        peerName,
        peerUUID,
        isPresenter,
      }
      // first we check if the username match the presenters username
      if (config.presenters && config.presenters.list && config.presenters.list.includes(peerName)) {
        presenters[socket.roomId][socket.id] = presenter
      } else {
        // if not match the presenters username, the first one join room is the presenter
        if (Object.keys(presenters[socket.roomId]).length === 0) {
          presenters[socket.roomId][socket.id] = presenter
        }
      }

      logger.info('[Join] - Connected presenters grp by roomId', presenters)

      isPresenter = peerToken ? isPresenter : await isPeerPresenter(socket.roomId, socket.id, peerName, peerUUID)

      const peer = room.getPeer(socket.id)

      peer?.updatePeerInfo({ type: 'presenter', status: isPresenter })

      logger.info('[Join] - Is presenter', {
        roomId: socket.roomId,
        peerName,
        peerPresenter: isPresenter,
      })

      if (room.isLocked() && !isPresenter) {
        logger.debug('The user was rejected because the room is locked, and they are not a presenter')
        return callback('isLocked')
      }

      if (room.isLobbyEnabled() && !isPresenter) {
        logger.debug(
          'The user is currently waiting to join the room because the lobby is enabled, and they are not a presenter',
        )
        room?.broadcast(socket.id, 'roomLobby', {
          peerId,
          peerName,
          lobby_status: 'waiting',
        })
        return callback('isLobby')
      }

      if ((config.host.protected || config.host.userAuth) && isPresenter && !config.host.usersFromDb) {
        const roomAllowedForUser = Request.isRoomAllowedForUser('[Join]', peerName, room.id)
        if (!roomAllowedForUser) {
          logger.warn('[Join] - Room not allowed for this peer', { peerName, roomId: room.id })
          return callback('notAllowed')
        }
      }

      // SCENARIO: Notify when the first user join room and is awaiting assistance...
      if (room.getPeersCount() === 1) {
        nodemailer.sendEmailAlert('join', {
          roomId: room.id,
          peerName,
          domain: socket.handshake.headers.host?.split(':')[0],
          os: osName ? `${osName} ${osVersion}` : '',
          browser: browserName ? `${browserName} ${browserVersion}` : '',
        })
      }

      callback(room.toJson())
    }
  })

  socket.on('getRouterRtpCapabilities', (_, callback) => {
    if (!roomManager.roomExists(socket)) {
      return callback({ error: 'Room not found' })
    }

    try {
      const { room, peer } = roomManager.getRoomAndPeer(socket)
      if (room && peer) {
        const { peerName } = peer

        logger.debug('Get RouterRtpCapabilities', peerName)
        const getRouterRtpCapabilities = room.getRtpCapabilities()

        // logger.debug('Get RouterRtpCapabilities callback', { callback: getRouterRtpCapabilities });

        callback(getRouterRtpCapabilities)
      }
    } catch (error: any) {
      logger.error('Get RouterRtpCapabilities error', error)
      callback({
        error: error.message,
      })
    }
  })

  socket.on('createWebRtcTransport', async (_, callback) => {
    if (!roomManager.roomExists(socket)) {
      return callback({ error: 'Room not found' })
    }

    try {
      const { room, peer } = roomManager.getRoomAndPeer(socket)
      if (room && peer) {
        const { peerName } = peer

        logger.debug('Create WebRtc transport', peerName)
        const createWebRtcTransport = await room.createWebRtcTransport(socket.id)

        // logger.debug('Create WebRtc transport callback', { callback: createWebRtcTransport });

        callback(createWebRtcTransport)
      }
    } catch (error: any) {
      logger.error('Create WebRtc Transport error', error)
      callback({
        error: error.message,
      })
    }
  })

  socket.on('connectTransport', async ({ transport_id, dtlsParameters }, callback) => {
    if (!roomManager.roomExists(socket)) {
      return callback({ error: 'Room not found' })
    }

    try {
      const { room, peer } = roomManager.getRoomAndPeer(socket)

      if (room && peer) {
        const { peerName } = peer || 'undefined'

        logger.debug('Connect transport', { peerName, transport_id })
        const connectTransport = await room.connectPeerTransport(socket.id, transport_id, dtlsParameters)

        // logger.debug('Connect transport', { callback: connectTransport });

        callback(connectTransport)
      }
    } catch (error: any) {
      logger.error('Connect transport error', error)
      callback({
        error: error.message,
      })
    }
  })

  socket.on('restartIce', async ({ transport_id }, callback) => {
    if (!roomManager.roomExists(socket)) {
      return callback({ error: 'Room not found' })
    }

    const peer = roomManager.getPeer(socket)

    if (!peer) {
      return callback({ error: 'Peer not found' })
    }

    const { peerName } = peer

    logger.debug('Restart ICE', { peerName, transport_id })

    try {
      const transport = peer.getTransport(transport_id)

      if (!transport) {
        throw new Error(`Restart ICE, transport with id "${transport_id}" not found`)
      }

      const iceParameters = await transport.restartIce()

      logger.debug('Restart ICE callback', { callback: iceParameters })

      callback(iceParameters)
    } catch (error: any) {
      logger.error('Restart ICE error', error)
      callback({
        error: error.message,
      })
    }
  })

  socket.on('produce', async ({ producerTransportId, kind, appData, rtpParameters }, callback) => {
    if (!roomManager.roomExists(socket)) {
      return callback({ error: 'Room not found' })
    }

    const { room, peer } = roomManager.getRoomAndPeer(socket)

    if (!room) {
      return callback({ error: 'Room not found' })
    }

    if (!peer) {
      return callback({ error: 'Peer not found' })
    }

    const { peerName } = peer || 'undefined'

    // peer_info.audio OR video ON
    const data = {
      roomId: room.id,
      peerName,
      peerId: socket.id,
      kind,
      type: appData.mediaType,
      status: true,
    }

    peer.updatePeerInfo(data)

    try {
      const producerId = await room.produce(socket.id, producerTransportId, rtpParameters, kind, appData.mediaType)

      logger.debug('Produce', {
        kind,
        type: appData.mediaType,
        peerName,
        peerId: socket.id,
        producerId,
      })

      // add & monitor producer audio level and active speaker
      if (kind === 'audio') {
        room.addProducerToAudioLevelObserver({ producerId })
        room.addProducerToActiveSpeakerObserver({ producerId })
      }

      // logger.debug('Producer transport callback', { callback: producerId });

      callback({
        producerId,
      })
    } catch (error: any) {
      logger.error('Producer transport error', error)
      callback({
        error: error.message,
      })
    }
  })

  socket.on('consume', async ({ consumerTransportId, producerId, rtpCapabilities }, callback) => {
    if (!roomManager.roomExists(socket)) {
      return callback({ error: 'Room not found' })
    }

    try {
      const { room, peer } = roomManager.getRoomAndPeer(socket)
      if (room && peer) {
        const { peerName } = peer
        const params = await room.consume(socket.id, consumerTransportId, producerId, rtpCapabilities)

        logger.debug('Consuming', {
          peerName,
          producerId,
          consumerId: params ? params.id : undefined,
        })

        // logger.debug('Consumer transport callback', { callback: params });

        callback(params)
      }
    } catch (error: any) {
      logger.error('Consumer transport error', error)
      callback({
        error: error.message,
      })
    }
  })

  socket.on('producerClosed', (data) => {
    if (!roomManager.roomExists(socket)) return
    const { room, peer } = roomManager.getRoomAndPeer(socket)
    if (room && peer) {
      peer.updatePeerInfo(data)
      room.closeProducer(socket.id, data.producerId)
    }
  })

  socket.on('pauseProducer', async ({ producerId }, callback) => {
    if (!roomManager.roomExists(socket)) return

    const peer = roomManager.getPeer(socket)

    if (!peer) {
      return callback({
        error: `Peer with ID: ${socket.id} for producer with id "${producerId}" not found`,
      })
    }

    const producer = peer.getProducer(producerId)

    if (!producer) {
      return callback({ error: `Producer with id "${producerId}" not found` })
    }

    try {
      await producer.pause()
    } catch (error: any) {
      return callback({ error: error.message })
    }

    const { peerName } = peer || 'undefined'

    logger.debug('Producer paused', { peerName, producerId })

    callback('successfully')
  })

  socket.on('resumeProducer', async ({ producerId }, callback) => {
    if (!roomManager.roomExists(socket)) return

    const peer = roomManager.getPeer(socket)

    if (!peer) {
      return callback({
        error: `peer with ID: "${socket.id}" for producer with id "${producerId}" not found`,
      })
    }

    const producer = peer.getProducer(producerId)

    if (!producer) {
      return callback({ error: `producer with id "${producerId}" not found` })
    }

    try {
      await producer.resume()
    } catch (error: any) {
      return callback({ error: error.message })
    }

    const { peerName } = peer || 'undefined'

    logger.debug('Producer resumed', { peerName, producerId })

    callback('successfully')
  })

  socket.on('resumeConsumer', async ({ consumerId }, callback) => {
    if (!roomManager.roomExists(socket)) return

    const peer = roomManager.getPeer(socket)

    if (!peer) {
      return callback({
        error: `peer with ID: "${socket.id}" for consumer with id "${consumerId}" not found`,
      })
    }

    const consumer = peer.getConsumer(consumerId)

    if (!consumer) {
      return callback({ error: `consumer with id "${consumerId}" not found` })
    }

    try {
      await consumer.resume()
    } catch (error: any) {
      return callback({ error: error.message })
    }

    const { peerName } = peer || 'undefined'

    logger.debug('Consumer resumed', { peerName, consumerId })

    callback('successfully')
  })

  socket.on('getProducers', () => {
    if (!roomManager.roomExists(socket)) return

    const { room, peer } = roomManager.getRoomAndPeer(socket)

    if (room && peer) {
      const { peerName } = peer || 'undefined'

      logger.debug('Get producers', peerName)

      // send all the current producer to newly joined member
      const producerList = room.getProducerListForPeer()

      socket.emit('newProducers', producerList)
    }
  })

  socket.on('getPeerCounts', async (_, callback) => {
    if (!roomManager.roomExists(socket)) return

    const room = roomManager.getRoom(socket)

    if (room) {
      const peerCounts = room.getPeersCount()

      logger.debug('Peer counts', { peerCounts })

      callback({ peerCounts })
    }
  })

  socket.on('cmd', async (dataObject) => {
    if (!roomManager.roomExists(socket)) return

    const data = checkXSS(dataObject)

    logger.debug('cmd', data)

    const room = roomManager.getRoom(socket)

    switch (data.type) {
      case 'ejectAll': {
        const { peerName, peerUUID } = data
        const isPresenter = await isPeerPresenter(socket.roomId, socket.id, peerName, peerUUID)
        if (!isPresenter) return
        break
      }
      case 'privacy': {
        const peer = room?.getPeer(socket.id)
        peer?.updatePeerInfo({ type: data.type, status: data.active })
        break
      }
      default: {
        break
      }
    }

    data.broadcast ? room?.broadcast(socket.id, 'cmd', data) : room?.sendTo(data.peerId, 'cmd', data)
  })

  socket.on('roomAction', async (dataObject) => {
    if (!roomManager.roomExists(socket)) return

    const data = checkXSS(dataObject)

    const isPresenter = await isPeerPresenter(socket.roomId, socket.id, data.peerName, data.peerUUID)

    const room = roomManager.getRoom(socket)
    if (room) {
      logger.debug('Room action:', data)

      switch (data.action) {
        case 'broadcasting': {
          if (!isPresenter) return
          room.setIsBroadcasting(data.roomBroadcasting)
          room.broadcast(socket.id, 'roomAction', data.action)
          break
        }
        case 'checkPassword': {
          const roomData = {
            room: {},
            password: 'KO',
          }
          if (data.password === room?.getPassword()) {
            roomData.room = room.toJson()
            roomData.password = 'OK'
          }
          room.sendTo(socket.id, 'roomPassword', roomData)
          break
        }
        case 'hostOnlyRecordingOff': {
          if (!isPresenter) return
          room.setHostOnlyRecording(false)
          room.broadcast(socket.id, 'roomAction', data.action)
          break
        }
        case 'hostOnlyRecordingOn': {
          if (!isPresenter) return
          room.setHostOnlyRecording(true)
          room.broadcast(socket.id, 'roomAction', data.action)
          break
        }
        case 'isBanned': {
          logger.info('The user has been banned from the room due to spamming messages', data)
          room.addBannedPeer(data.peerUUID)
          break
        }
        case 'lobbyOff': {
          if (!isPresenter) return
          room.setLobbyEnabled(false)
          room.broadcast(socket.id, 'roomAction', data.action)
          break
        }
        case 'lobbyOn': {
          if (!isPresenter) return
          room.setLobbyEnabled(true)
          room.broadcast(socket.id, 'roomAction', data.action)
          break
        }
        case 'lock': {
          if (!isPresenter) return
          if (!room.isLocked()) {
            room.setLocked(true, data.password)
            room.broadcast(socket.id, 'roomAction', data.action)
          }
          break
        }
        case 'unlock': {
          if (!isPresenter) return
          room.setLocked(false)
          room.broadcast(socket.id, 'roomAction', data.action)
          break
        }
        default: {
          break
        }
      }
      logger.debug('Room status', {
        broadcasting: room.isBroadcasting(),
        locked: room.isLocked(),
        lobby: room.isLobbyEnabled(),
        hostOnlyRecording: room.isHostOnlyRecording(),
      })
    }
  })

  socket.on('roomLobby', (dataObject) => {
    if (!roomManager.roomExists(socket)) return

    const data = checkXSS(dataObject)

    const room = roomManager.getRoom(socket)
    if (room) {
      data.room = room.toJson()

      logger.debug('Room lobby', {
        peerId: data.peerId,
        peerName: data.peerName,
        peersId: data.peersId,
        lobby: data.lobbyStatus,
        broadcast: data.broadcast,
      })

      if (data.peersId && data.broadcast) {
        for (const peerId in data.peersId) {
          room.sendTo(data.peersId[peerId], 'roomLobby', data)
        }
      } else {
        room.sendTo(data.peerId, 'roomLobby', data)
      }
    }
  })

  socket.on('peerAction', async (dataObject) => {
    if (!roomManager.roomExists(socket)) return

    const data = checkXSS(dataObject)

    logger.debug('Peer action', data)

    const presenterActions = ['mute', 'unmute', 'hide', 'unhide', 'stop', 'start', 'eject', 'ban', 'geoLocation']

    if (presenterActions.includes(data.action)) {
      const isPresenter = await isPeerPresenter(socket.roomId, socket.id, data.from_peerName, data.from_peerUUID)
      if (!isPresenter) return
    }

    const room = roomManager.getRoom(socket)
    if (room) {
      if (data.action === 'ban') room.addBannedPeer(data.to_peerUUID)
      data.broadcast ? room.broadcast(data.peerId, 'peerAction', data) : room.sendTo(data.peerId, 'peerAction', data)
    }
  })

  socket.on('updatePeerInfo', (dataObject) => {
    if (!roomManager.roomExists(socket)) return

    const { room, peer } = roomManager.getRoomAndPeer(socket)

    if (!peer) return

    const data = checkXSS(dataObject)

    peer.updatePeerInfo(data)

    if (data.broadcast) {
      logger.debug('updatePeerInfo broadcast data')
      room?.broadcast(socket.id, 'updatePeerInfo', data)
    }
  })

  socket.on('updateRoomModerator', async (dataObject) => {
    const room = roomManager.getRoom(socket)

    if (!room) return

    const data = checkXSS(dataObject)

    const isPresenter = await isPeerPresenter(socket.roomId, socket.id, data.peerName, data.peerUUID)

    if (!isPresenter) return

    const moderator = data.moderator

    room.updateRoomModerator(moderator)

    switch (moderator.type) {
      case 'audio_cant_unmute':
      case 'chat_cant_chatgpt':
      case 'chat_cant_privately':
      case 'screen_cant_share':
      case 'video_cant_unhide': {
        room.broadcast(socket.id, 'updateRoomModerator', moderator)
        break
      }
      default: {
        break
      }
    }
  })

  socket.on('updateRoomModeratorALL', async (dataObject) => {
    const room = roomManager.getRoom(socket)

    if (!room) return

    const data = checkXSS(dataObject)

    const isPresenter = await isPeerPresenter(socket.roomId, socket.id, data.peerName, data.peerUUID)

    if (!isPresenter) return

    const moderator = data.moderator

    room.updateRoomModeratorALL(moderator)

    room?.broadcast(socket.id, 'updateRoomModeratorALL', moderator)
  })

  socket.on('getRoomInfo', async (_, callback) => {
    const { room, peer } = roomManager.getRoomAndPeer(socket)
    if (!room || !peer) return

    const { peerName } = peer

    logger.debug('Send Room Info to', peerName)

    callback(room.toJson())
  })

  socket.on('fileInfo', (dataObject) => {
    const room = roomManager.getRoom(socket)

    if (!room) return

    const data = checkXSS(dataObject)

    if (!isValidFileName(data.fileName)) {
      logger.debug('File name not valid', data)
      return
    }

    logger.debug('Send File Info', data)

    data.broadcast ? room?.broadcast(socket.id, 'fileInfo', data) : room.sendTo(data.peerId, 'fileInfo', data)
  })

  socket.on('file', (data) => {
    const room = roomManager.getRoom(socket)
    if (!room) return

    data.broadcast ? room?.broadcast(socket.id, 'file', data) : room.sendTo(data.peerId, 'file', data)
  })

  socket.on('fileAbort', (dataObject) => {
    const room = roomManager.getRoom(socket)
    if (!room) return

    const data = checkXSS(dataObject)

    room.broadcast(socket.id, 'fileAbort', data)
  })

  socket.on('receiveFileAbort', (dataObject) => {
    const room = roomManager.getRoom(socket)
    if (!room) return

    const data = checkXSS(dataObject)

    room.broadcast(socket.id, 'receiveFileAbort', data)
  })

  socket.on('shareVideoAction', (dataObject) => {
    const room = roomManager.getRoom(socket)
    if (!room) return

    const data = checkXSS(dataObject)

    if (data.action === 'open' && !isValidHttpURL(data.video_url)) {
      logger.debug('Video src not valid', data)
      return
    }

    logger.debug('Share video: ', data)

    data.peerId === 'all'
      ? room.broadcast(socket.id, 'shareVideoAction', data)
      : room.sendTo(data.peerId, 'shareVideoAction', data)
  })

  socket.on('wbCanvasToJson', (dataObject) => {
    const room = roomManager.getRoom(socket)
    if (!room) return

    const data = checkXSS(dataObject)

    // const objLength = bytesToSize(Object.keys(data).length);

    // logger.debug('Send Whiteboard canvas JSON', { length: objLength });

    room.broadcast(socket.id, 'wbCanvasToJson', data)
  })

  socket.on('whiteboardAction', (dataObject) => {
    const room = roomManager.getRoom(socket)
    if (!room) return

    const data = checkXSS(dataObject)

    logger.debug('Whiteboard', data)
    room?.broadcast(socket.id, 'whiteboardAction', data)
  })

  socket.on('setVideoOff', (dataObject) => {
    const room = roomManager.getRoom(socket)
    if (!room) return

    const data = checkXSS(dataObject)

    logger.debug('Video off data', data.peerName)

    room?.broadcast(socket.id, 'setVideoOff', data)
  })

  socket.on('recordingAction', async (dataObject) => {
    const room = roomManager.getRoom(socket)
    if (!room) return

    const data = checkXSS(dataObject)

    logger.debug('Recording action', data)

    room.broadcast(socket.id, 'recordingAction', data)
  })

  socket.on('refreshParticipantsCount', () => {
    const room = roomManager.getRoom(socket)
    if (!room) return

    const peerCounts = room.getPeers().size

    const data = {
      roomId: socket.roomId,
      peer_counts: peerCounts,
    }
    logger.debug('Refresh Participants count', data)
    room.broadcast(socket.id, 'refreshParticipantsCount', data)
  })

  socket.on('message', (dataObject) => {
    const { room, peer } = roomManager.getRoomAndPeer(socket)
    if (!room || !peer) return

    const data = checkXSS(dataObject)

    const { peerName } = peer

    const realPeer = data.peerName === peerName

    if (!realPeer) {
      logger.warn('Fake message detected', {
        ip: getSocketIp(socket),
        realFrom: peerName,
        fakeFrom: data.peerName,
        msg: data.peer_msg,
      })
      return
    }

    logger.info('message', data)

    data.to_peerId === 'all'
      ? room?.broadcast(socket.id, 'message', data)
      : room?.sendTo(data.to_peerId, 'message', data)
  })

  socket.on('getChatGPT', async ({ time, room, name, prompt, context }, callback) => {
    if (!roomManager.roomExists(socket)) return

    if (!config.chatGPT.enabled) return callback({ message: 'ChatGPT seems disabled, try later!' })

    // https://platform.openai.com/docs/api-reference/completions/create
    try {
      // Add the prompt to the context
      context.push({ role: 'user', content: prompt })
      // Call OpenAI's API to generate response
      const completion = await chatGPT.chat.completions.create({
        model: config.chatGPT.model || 'gpt-3.5-turbo',
        messages: context,
        max_tokens: config.chatGPT.maxTokens,
        temperature: config.chatGPT.temperature,
      })
      // Extract message from completion
      const message = completion?.choices[0]?.message?.content?.trim()
      // Add response to context
      context.push({ role: 'assistant', content: message })
      // Log conversation details
      logger.info('ChatGPT', {
        time,
        room,
        name,
        context,
      })
      // Callback response to client
      callback({ message, context })
    } catch (error: any) {
      if (error.name === 'APIError') {
        logger.error('ChatGPT', {
          name: error.name,
          status: error.status,
          message: error.message,
          code: error.code,
          type: error.type,
        })
        callback({ message: error.message })
      } else {
        // Non-API error
        logger.error('ChatGPT', error)
        callback({ message: error.message })
      }
    }
  })

  // https://docs.heygen.com/reference/avatar-list
  socket.on('getAvatarList', async (_, callback) => {
    if (!config.videoAI.enabled || !config.videoAI.apiKey)
      return callback({ error: 'Video AI seems disabled, try later!' })
    try {
      const response = await axios.get(`${config.videoAI.basePath}/v1/avatar.list`, {
        headers: {
          'Content-Type': 'application/json',
          'X-Api-Key': config.videoAI.apiKey,
        },
      })

      const data = { response: response.data.data }

      // logger.debug('getAvatarList', data);

      callback(data)
    } catch (error: any) {
      logger.error('getAvatarList', error.response.data)
      callback({ error: error.response?.status === 500 ? 'Internal server error' : error.response.data.message })
    }
  })

  // https://docs.heygen.com/reference/get-voices
  socket.on('getVoiceList', async (_, callback) => {
    if (!config.videoAI.enabled || !config.videoAI.apiKey)
      return callback({ error: 'Video AI seems disabled, try later!' })
    try {
      const response = await axios.get(`${config.videoAI.basePath}/v1/voice.list`, {
        headers: {
          'Content-Type': 'application/json',
          'X-Api-Key': config.videoAI.apiKey,
        },
      })

      const data = { response: response.data.data }

      // logger.debug('getVoiceList', data);

      callback(data)
    } catch (error: any) {
      logger.error('getVoiceList', error.response.data)
      callback({ error: error.response?.status === 500 ? 'Internal server error' : error.response.data.message })
    }
  })

  // https://docs.heygen.com/reference/new-session
  socket.on('streamingNew', async ({ quality, avatar_id, voice_id }, callback) => {
    if (!roomManager.roomExists(socket)) return

    if (!config.videoAI.enabled || !config.videoAI.apiKey)
      return callback({ error: 'Video AI seems disabled, try later!' })
    try {
      const voice = voice_id ? { voice_id } : {}
      const response = await axios.post(
        `${config.videoAI.basePath}/v1/streaming.new`,
        {
          quality,
          avatar_id,
          voice,
        },
        {
          headers: {
            accept: 'application/json',
            'content-type': 'application/json',
            'x-api-key': config.videoAI.apiKey,
          },
        },
      )

      logger.warn('STREAMING NEW', response)

      const data = { response: response.data }

      logger.debug('streamingNew', data)

      callback(data)
    } catch (error: any) {
      logger.error('streamingNew', error.response.data)
      callback({ error: error.response?.status === 500 ? 'Internal server error' : error.response.data.message })
    }
  })

  // https://docs.heygen.com/reference/start-session
  socket.on('streamingStart', async ({ session_id, sdp }, callback) => {
    if (!roomManager.roomExists(socket)) return

    if (!config.videoAI.enabled || !config.videoAI.apiKey)
      return callback({ error: 'Video AI seems disabled, try later!' })

    try {
      const response = await axios.post(
        `${config.videoAI.basePath}/v1/streaming.start`,
        { session_id, sdp },
        {
          headers: {
            'Content-Type': 'application/json',
            'X-Api-Key': config.videoAI.apiKey,
          },
        },
      )

      const data = { response: response.data.data }

      logger.debug('startSessionAi', data)

      callback(data)
    } catch (error: any) {
      logger.error('streamingStart', error.response.data)
      callback({ error: error.response?.status === 500 ? 'Internal server error' : error.response.data.message })
    }
  })

  // https://docs.heygen.com/reference/submit-ice-information
  socket.on('streamingICE', async ({ session_id, candidate }, callback) => {
    if (!roomManager.roomExists(socket)) return

    if (!config.videoAI.enabled || !config.videoAI.apiKey)
      return callback({ error: 'Video AI seems disabled, try later!' })

    try {
      const response = await axios.post(
        `${config.videoAI.basePath}/v1/streaming.ice`,
        { session_id, candidate },
        {
          headers: {
            'Content-Type': 'application/json',
            'X-Api-Key': config.videoAI.apiKey,
          },
        },
      )

      const data = { response: response.data }

      logger.debug('streamingICE', data)

      callback(data)
    } catch (error: any) {
      logger.error('streamingICE', error.response.data)
      callback({ error: error.response?.status === 500 ? 'Internal server error' : error.response.data.message })
    }
  })

  // https://docs.heygen.com/reference/send-task
  socket.on('streamingTask', async ({ session_id, text }, callback) => {
    if (!roomManager.roomExists(socket)) return

    if (!config.videoAI.enabled || !config.videoAI.apiKey)
      return callback({ error: 'Video AI seems disabled, try later!' })
    try {
      const response = await axios.post(
        `${config.videoAI.basePath}/v1/streaming.task`,
        {
          session_id,
          text,
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'X-Api-Key': config.videoAI.apiKey,
          },
        },
      )

      const data = { response: response.data }

      logger.debug('streamingTask', data)

      callback(data)
    } catch (error: any) {
      logger.error('streamingTask', error.response.data)
      callback({ error: error.response?.status === 500 ? 'Internal server error' : error.response.data.message })
    }
  })

  socket.on('talkToOpenAI', async ({ text, context }, callback) => {
    if (!roomManager.roomExists(socket)) return

    if (!config.videoAI.enabled || !config.videoAI.apiKey)
      return callback({ error: 'Video AI seems disabled, try later!' })
    try {
      const systemLimit = config.videoAI.systemLimit
      const arr = {
        messages: [...context, { role: 'system', content: systemLimit }, { role: 'user', content: text }],
        model: 'gpt-3.5-turbo',
      }
      const chatCompletion = await chatGPT.chat.completions.create(arr)
      const chatText = chatCompletion?.choices[0]?.message.content
      context.push({ role: 'system', content: chatText }, { role: 'assistant', content: chatText })

      const data = { response: chatText, context }

      logger.debug('talkToOpenAI', data)

      callback(data)
    } catch (error: any) {
      logger.error('talkToOpenAI', error.response.data)
      callback({ error: error.response?.status === 500 ? 'Internal server error' : error.response.data.message })
    }
  })

  // https://docs.heygen.com/reference/close-session
  socket.on('streamingStop', async ({ session_id }, callback) => {
    if (!roomManager.roomExists(socket)) return

    if (!config.videoAI.enabled || !config.videoAI.apiKey)
      return callback({ error: 'Video AI seems disabled, try later!' })
    try {
      const response = await axios.post(
        `${config.videoAI.basePath}/v1/streaming.stop`,
        {
          session_id,
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'X-Api-Key': config.videoAI.apiKey,
          },
        },
      )

      const data = { response: response.data }

      logger.debug('streamingStop', data)

      callback(data)
    } catch (error: any) {
      logger.error('streamingStop', error.response.data)
      callback({ error: error.response?.status === 500 ? 'Internal server error' : error.response.data.message })
    }
  })

  socket.on('getRTMP', async (_, callback) => {
    const room = roomManager.getRoom(socket)
    if (!room) return

    const rtmpFiles = await room.getRTMP(config.server.rtmp.dir)

    callback(rtmpFiles)
  })

  socket.on('startRTMP', async (dataObject, callback) => {
    if (!roomManager.roomExists(socket)) return

    if (config.server.rtmp && rtmpManager.rtmpFileStreamsCount >= config.server.rtmp.maxStreams) {
      logger.warn('RTMP max file streams reached', rtmpManager.rtmpFileStreamsCount)
      return callback(false)
    }

    const data = checkXSS(dataObject)
    const { peerName, peerUUID, file } = data
    const isPresenter = await isPeerPresenter(socket.roomId, socket.id, peerName, peerUUID)
    if (!isPresenter) return callback(false)

    const room = roomManager.getRoom(socket)
    if (!room) return callback(false)
    const host = config.ngrok.enabled ? 'localhost' : socket.handshake.headers.host?.split(':')[0]
    const rtmp = await room.startRTMP(socket.id, room, host, 1935, `../${config.server.rtmp.dir}/${file}`)

    if (rtmp) rtmpManager.rtmpFileStreamsCount++

    logger.debug('startRTMP - rtmpFileStreamsCount ---->', rtmpManager.rtmpFileStreamsCount)

    callback(rtmp)
  })

  socket.on('stopRTMP', async () => {
    const room = roomManager.getRoom(socket)
    if (!room) return
    rtmpManager.rtmpFileStreamsCount--

    logger.debug('stopRTMP - rtmpFileStreamsCount ---->', rtmpManager.rtmpFileStreamsCount)

    await room.stopRTMP()
  })

  socket.on('endOrErrorRTMP', async () => {
    if (!roomManager.roomExists(socket)) return

    rtmpManager.rtmpFileStreamsCount--

    logger.debug('endRTMP - rtmpFileStreamsCount ---->', rtmpManager.rtmpFileStreamsCount)
  })

  socket.on('startRTMPfromURL', async (dataObject, callback) => {
    const room = roomManager.getRoom(socket)
    if (!room) return callback(false)

    if (config.server.rtmp && rtmpManager.rtmpUrlStreamsCount >= config.server.rtmp.maxStreams) {
      logger.warn('RTMP max Url streams reached', rtmpManager.rtmpUrlStreamsCount)
      return callback(false)
    }

    const data = checkXSS(dataObject)
    const { peerName, peerUUID, inputVideoURL } = data
    const isPresenter = await isPeerPresenter(socket.roomId, socket.id, peerName, peerUUID)
    if (!isPresenter) return callback(false)

    const host = config.ngrok.enabled ? 'localhost' : socket.handshake.headers.host?.split(':')[0]
    const rtmp = await room.startRTMPfromURL(socket.id, room, host, 1935, inputVideoURL)

    if (rtmp) rtmpManager.rtmpUrlStreamsCount++

    logger.debug('startRTMPfromURL - rtmpUrlStreamsCount ---->', rtmpManager.rtmpUrlStreamsCount)

    callback(rtmp)
  })

  socket.on('stopRTMPfromURL', async () => {
    const room = roomManager.getRoom(socket)
    if (!room) return

    rtmpManager.rtmpUrlStreamsCount--

    logger.debug('stopRTMPfromURL - rtmpUrlStreamsCount ---->', rtmpManager.rtmpUrlStreamsCount)

    await room.stopRTMPfromURL()
  })

  socket.on('endOrErrorRTMPfromURL', async () => {
    if (!roomManager.roomExists(socket)) return

    rtmpManager.rtmpUrlStreamsCount--

    logger.debug('endRTMPfromURL - rtmpUrlStreamsCount ---->', rtmpManager.rtmpUrlStreamsCount)
  })

  socket.on('createPoll', (dataObject) => {
    const room = roomManager.getRoom(socket)
    if (!room) return

    const data = checkXSS(dataObject)
    const { question, options } = data

    const newPoll = {
      question,
      options,
      voters: new Map(),
    }

    const roomPolls = room.getPolls()

    roomPolls.push(newPoll)
    room.sendToAll('updatePolls', room.convertPolls(roomPolls))
    logger.debug('[Poll] createPoll', roomPolls)
  })

  socket.on('vote', (dataObject) => {
    const { room, peer } = roomManager.getRoomAndPeer(socket)
    if (!room || !peer) return

    const data = checkXSS(dataObject)

    const { peerName } = peer || socket.id

    const roomPolls = room.getPolls()

    const poll = roomPolls[data.pollIndex]
    if (poll) {
      poll.voters.set(peerName, data.option)
      room.sendToAll('updatePolls', room.convertPolls(roomPolls))
      logger.debug('[Poll] vote', roomPolls)
    }
  })

  socket.on('updatePoll', () => {
    const room = roomManager.getRoom(socket)
    if (!room) return
    const roomPolls = room.getPolls()

    if (roomPolls.length > 0) {
      room.sendToAll('updatePolls', room.convertPolls(roomPolls))
      logger.debug('[Poll] updatePoll', roomPolls)
    }
  })

  socket.on('editPoll', (dataObject) => {
    const room = roomManager.getRoom(socket)
    if (!room) return

    const data = checkXSS(dataObject)
    const { index, question, options } = data
    const roomPolls = room.getPolls()!

    if (roomPolls[index]) {
      roomPolls[index].question = question
      roomPolls[index].options = options
      room?.sendToAll('updatePolls', roomPolls)
      logger.debug('[Poll] editPoll', roomPolls)
    }
  })

  socket.on('deletePoll', async (data) => {
    const room = roomManager.getRoom(socket)
    if (!room) return

    // , peerName, peerUUID
    const { index } = checkXSS(data)

    // Disable for now...
    // const isPresenter = await isPeerPresenter(socket.roomId, socket.id, peerName, peerUUID);
    // if (!isPresenter) return;

    const roomPolls = room.getPolls()

    if (roomPolls[index]) {
      roomPolls.splice(index, 1)
      room.sendToAll('updatePolls', roomPolls)
      logger.debug('[Poll] deletePoll', roomPolls)
    }
  })

  // Room collaborative editor

  socket.on('editorChange', (dataObject) => {
    const room = roomManager.getRoom(socket)
    if (!room) return

    // const data = checkXSS(dataObject);
    const data = dataObject

    room.broadcast(socket.id, 'editorChange', data)
  })

  socket.on('editorActions', (dataObject) => {
    const room = roomManager.getRoom(socket)
    if (!room) return

    const data = checkXSS(dataObject)

    logger.debug('editorActions', data)

    room.broadcast(socket.id, 'editorActions', data)
  })

  socket.on('editorUpdate', (dataObject) => {
    const room = roomManager.getRoom(socket)
    if (!room) return

    // const data = checkXSS(dataObject);
    const data = dataObject

    room.broadcast(socket.id, 'editorUpdate', data)
  })

  socket.on('disconnect', async () => {
    const { room, peer } = roomManager.getRoomAndPeer(socket)
    if (!room || !peer) return

    const { peerName, peerUUID } = peer

    const isPresenter = await isPeerPresenter(socket.roomId, socket.id, peerName, peerUUID)

    logger.debug('[Disconnect] - peer name', peerName)

    room.removePeer(socket.id)

    if (room.getPeers().size === 0) {
      rtmpManager.stopRTMPActiveStreams(isPresenter, room)

      roomManager.roomList.delete(socket.roomId)

      delete presenters[socket.roomId]

      logger.info('[Disconnect] - Last peer - current presenters grouped by roomId', presenters)

      const activeRooms = roomManager.getActiveRooms()

      logger.info('[Disconnect] - Last peer - current active rooms', activeRooms)

      const activeStreams = rtmpManager.getRTMPActiveStreams()

      logger.info('[Disconnect] - Last peer - current active RTMP streams', activeStreams)
    }

    room.broadcast(socket.id, 'removeMe', removeMeData(room, peerName, isPresenter))

    if (isPresenter) authHost.remove(socket)

    socket.roomId = ''
  })

  socket.on('exitRoom', async (_, callback) => {
    const { room, peer } = roomManager.getRoomAndPeer(socket)
    if (!room || !peer) {
      return callback({
        error: 'Not currently in a room',
      })
    }

    const { peerName, peerUUID } = peer || {}

    const isPresenter = await isPeerPresenter(socket.roomId, socket.id, peerName, peerUUID)

    logger.debug('Exit room', peerName)

    room.removePeer(socket.id)

    room?.broadcast(socket.id, 'removeMe', removeMeData(room, peerName, isPresenter))

    if (room.getPeers().size === 0) {
      rtmpManager.stopRTMPActiveStreams(isPresenter, room)

      roomManager.roomList.delete(socket.roomId)

      delete presenters[socket.roomId]

      logger.info('[REMOVE ME] - Last peer - current presenters grouped by roomId', presenters)

      const activeRooms = roomManager.getActiveRooms()

      logger.info('[REMOVE ME] - Last peer - current active rooms', activeRooms)

      const activeStreams = rtmpManager.getRTMPActiveStreams()

      logger.info('[REMOVE ME] - Last peer - current active RTMP streams', activeStreams)
    }

    socket.roomId = ''

    if (isPresenter) authHost.remove(socket)
    callback('Successfully exited room')
  })

  function removeMeData(room: Room, peerName: string, isPresenter: boolean) {
    const roomId = room && socket.roomId
    const peerCounts = room && room.getPeers().size > 0
    const data = {
      roomId,
      peerId: socket.id,
      peerName,
      peerCounts,
      isPresenter,
    }
    logger.debug('[REMOVE ME DATA]', data)
    return data
  }
})
