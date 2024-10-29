import { Injectable } from '@nestjs/common'
import os from 'node:os'
import crypto from 'node:crypto'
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

  MD5(data: string): string {
    return crypto.createHash('md5').update(data).digest('hex')
  }

  resolvePath(filePath: string) {
    return path.resolve(path.dirname(__dirname), filePath)
  }
}

export const utils = new UtilsService()
