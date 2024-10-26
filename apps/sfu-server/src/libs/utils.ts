/* eslint-disable unicorn/prefer-string-raw */

import type { Socket } from 'socket.io'

import type Room from './Room'

import os from 'node:os'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import CryptoJS from 'crypto-js'
import jwt, { type JwtPayload } from 'jsonwebtoken'

import config from '../config'
import Logger from './Logger'

const logger = new Logger('utils')

const jwtCfg = {
  JWT_KEY: (config.jwt && config.jwt.key) || 'mirotalksfu_jwt_secret',
  JWT_EXP: (config.jwt && config.jwt.exp) || '1h',
}

export function resolvePath(path: string) {
  return resolve(dirname(fileURLToPath(import.meta.url)), path)
}

export function getIPv4() {
  const ifaces = os.networkInterfaces()
  for (const interfaceName in ifaces) {
    const iface = ifaces[interfaceName]
    for (const { address, family, internal } of iface!) {
      if (family === 'IPv4' && !internal) {
        return address
      }
    }
  }
  return '0.0.0.0'
}

/**
 * 将字节数转换为更易读的格式（如 KB, MB, GB 等）。
 * @param bytes - 输入的字节数。
 * @returns 格式化后的字符串，表示字节大小。
 */
export function bytesToSize(bytes: number): string {
  const sizes = ['B', 'K', 'M', 'G', 'T']
  const KIBI = 1024
  if (bytes === 0) return '0 B'
  const i = Math.floor(Math.log(bytes) / Math.log(KIBI))
  return `${(bytes / KIBI ** i).toFixed(2)} ${sizes[i]}`
}

export async function isValidToken(token: string) {
  return new Promise((resolve) => {
    jwt.verify(token, jwtCfg.JWT_KEY, (err) => {
      resolve(!err)
    })
  })
}

export function encodeToken(token: Recordable) {
  if (!token) return ''

  const { username = 'username', password = 'password', presenter = false, expire } = token

  const expireValue = expire || jwtCfg.JWT_EXP

  // Constructing payload
  const payload = {
    username: String(username),
    password: String(password),
    presenter: String(presenter),
  }

  // Encrypt payload using AES encryption
  const payloadString = JSON.stringify(payload)
  const encryptedPayload = CryptoJS.AES.encrypt(payloadString, jwtCfg.JWT_KEY).toString()

  // Constructing JWT token
  const jwtToken = jwt.sign({ data: encryptedPayload }, jwtCfg.JWT_KEY, { expiresIn: expireValue })

  return jwtToken
}

export function decodeToken(jwtToken: string) {
  if (!jwtToken) return null

  // Verify and decode the JWT token
  const decodedToken = jwt.verify(jwtToken, jwtCfg.JWT_KEY) as JwtPayload
  if (!decodedToken || !decodedToken.data) {
    throw new Error('Invalid token')
  }

  // Decrypt the payload using AES decryption
  const decryptedPayload = CryptoJS.AES.decrypt(decodedToken.data, jwtCfg.JWT_KEY).toString(CryptoJS.enc.Utf8)

  // Parse the decrypted payload as JSON
  const payload = JSON.parse(decryptedPayload)

  return payload
}

const presenters: Record<string, Record<string, any>> = {}

export async function isPeerPresenter(roomId: string, peerId: string, peerName: string, peerUUID: string) {
  try {
    if (config.presenters && config.presenters.joinFirst && (!presenters[roomId] || !presenters[roomId][peerId])) {
      for (const [existingPeerID, presenter] of Object.entries(presenters[roomId] || {})) {
        if (presenter.peerName === peerName) {
          logger.info('Presenter found', { room: roomId, peerId: existingPeerID, peerName })
          return true
        }
      }
      return false
    }

    const isPresenter =
      (config.presenters &&
        config.presenters.joinFirst &&
        typeof presenters[roomId] === 'object' &&
        Object.keys(presenters[roomId][peerId]).length > 1 &&
        presenters[roomId][peerId].peerName === peerName &&
        presenters[roomId][peerId].peerUUID === peerUUID) ||
      (config.presenters && config.presenters.list && config.presenters.list.includes(peerName))

    logger.debug('isPeerPresenter', {
      roomId,
      peerId,
      peerName,
      peerUUID,
      isPresenter,
    })

    return isPresenter
  } catch (error) {
    logger.error('isPeerPresenter', error)
    return false
  }
}

export function getSocketIp(socket: Socket): null | string {
  let address = socket.handshake.headers['x-forwarded-for'] as null | string | undefined
  address = address || socket.handshake.address

  if (!address || address === '::1') {
    return null
  }

  return address
}

export function getActiveRooms(roomList: Map<string, Room>) {
  const roomIds = [...roomList.keys()]
  const roomPeersArray = roomIds.map((roomId) => {
    const room = roomList.get(roomId)
    const peerCount = (room && room.getPeers().size > 0) || 0
    const broadcasting = (room && room.isBroadcasting()) || false
    return {
      room: roomId,
      broadcasting,
      peers: peerCount,
    }
  })
  return roomPeersArray
}

export function isValidFileName(fileName: string) {
  const invalidChars = /[\\/?*|:"<>]/
  return !invalidChars.test(fileName)
}

export function isValidHttpURL(input: string) {
  const parts = [
    '^(https?:\\/\\/)?', // protocol
    '(?:', // Non-capturing group for domain or localhost or IP
    '(?:\\w(?:[\\w-]*\\w)?\\.)+[a-z]{2,}|', // Domain name
    'localhost|', // localhost
    '(?:\\d{1,3}\\.){3}\\d{1,3}', // IP (v4) address
    ')',
    '(:\\d+)?', // Port
    '(\\/[\\w%.~+-]*)*', // Path
    '(\\?[\\w;&%.~+=-]*)?', // Query string
    '(#[\\w-]*)?$', // Hash
  ]

  // 拼接正则表达式并测试输入
  const pattern = new RegExp(parts.join(''), 'i')
  return pattern.test(input)
}

export const Result = {
  success(data: any, message: string = 'Success'): ResultType {
    return {
      code: 0,
      data,
      message,
    }
  },
  error(message: string = 'Error', data: any = null): ResultType {
    return {
      code: 1,
      data,
      message,
    }
  },
}
