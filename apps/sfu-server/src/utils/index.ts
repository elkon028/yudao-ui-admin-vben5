/* eslint-disable unicorn/prefer-string-raw */

import os from 'node:os'
import crypto from 'crypto-js'
import path from 'node:path'
import { Socket } from 'socket.io'

export function cpus() {
  return os.cpus()
}

export function getIPv4() {
  const ifaces = os.networkInterfaces()
  for (const interfaceName in ifaces) {
    const iface = ifaces[interfaceName]
    for (const { address, family, internal } of iface) {
      if (family === 'IPv4' && !internal) {
        return address
      }
    }
  }
  return '0.0.0.0'
}

export function getSocketIp(socket: Socket): null | string {
  // Keys are lowercased. Values are not modified.
  let address = socket.handshake.headers['x-forwarded-for']

  if (Array.isArray(address)) {
    address = address[0]
  }

  address = address || socket.handshake.address

  if (!address || address === '::1') {
    return null
  }

  return address
}

export function MD5(data: string): string {
  return crypto.MD5(data).toString()
}

export function encrypt(data: string, key: string): string {
  const encrypted = crypto.AES.encrypt(data, key).toString()
  return encrypted
}

export function decrypt(encrypted: string, key: string): string {
  const decrypted = crypto.AES.decrypt(encrypted, key).toString(crypto.enc.Utf8)
  return decrypted
}

export function genRandomString(length: number): string {
  let result = ''
  const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
  const charactersLength = characters.length
  for (let i = 0; i < length; i++) {
    result += characters.charAt(Math.floor(Math.random() * charactersLength))
  }
  return result
}

export function resolvePath(filePath: string) {
  return path.resolve(path.dirname(__dirname), filePath)
}

export function bytesToSize(bytes: number): string {
  const sizes = ['B', 'K', 'M', 'G', 'T']
  const KIBI = 1024
  if (bytes === 0) return '0 B'
  const i = Math.floor(Math.log(bytes) / Math.log(KIBI))
  return `${(bytes / KIBI ** i).toFixed(2)} ${sizes[i]}`
}

export function isValidRoomId(roomId: string): boolean {
  return /^[\w-]{5,16}$/.test(roomId)
}

export function isValidFileName(fileName: string) {
  const invalidChars = /[\\/?*|:"<>]/
  return !invalidChars.test(fileName)
}

export function isValidHttpURL(url: string) {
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
  return pattern.test(url)
}
