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
