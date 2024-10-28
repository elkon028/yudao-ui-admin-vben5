import { Injectable } from '@nestjs/common'
import os from 'node:os'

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
}

export const utils = new UtilsService()
