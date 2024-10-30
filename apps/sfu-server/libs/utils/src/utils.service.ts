import { Injectable } from '@nestjs/common'
import os from 'node:os'
import crypto from 'crypto-js'
import path from 'node:path'

@Injectable()
export class UtilsService {
  cpus() {
    return os.cpus()
  }

  getIPv4() {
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

  getSocketIp(socket: any): null | string {
    let address = socket.handshake.headers['x-forwarded-for'] as null | string | undefined
    address = address || socket.handshake.address

    if (!address || address === '::1') {
      return null
    }

    return address
  }

  MD5(data: string): string {
    return crypto.MD5(data).toString()
  }

  resolvePath(filePath: string) {
    return path.resolve(path.dirname(__dirname), filePath)
  }

  bytesToSize(bytes: number): string {
    const sizes = ['B', 'K', 'M', 'G', 'T']
    const KIBI = 1024
    if (bytes === 0) return '0 B'
    const i = Math.floor(Math.log(bytes) / Math.log(KIBI))
    return `${(bytes / KIBI ** i).toFixed(2)} ${sizes[i]}`
  }
}

export const utils = new UtilsService()
