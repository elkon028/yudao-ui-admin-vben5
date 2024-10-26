import type { Request } from 'express'
import type { Socket } from 'socket.io'

import config from '../config'
import Logger from './Logger'
import { getSocketIp } from './utils'

const logger = new Logger('AuthHost')

class AuthHost {
  authenticated: boolean = false
  authorizedHosts: Map<string, boolean>
  constructor() {
    this.authorizedHosts = new Map()
    this.authenticated = !config.host.protected
  }

  getIP(request: Request) {
    return (
      request.headers['x-forwarded-for'] ||
      request.headers['X-Forwarded-For'] ||
      request.socket.remoteAddress ||
      request.ip
    )
  }

  getAuthorized() {
    return Object.fromEntries(this.authorizedHosts)
  }

  setAuthorized(ip: string, authorized: boolean) {
    this.authorizedHosts.set(ip, authorized)
  }

  isAuthorized(ip: string) {
    return this.authorizedHosts.has(ip)
  }

  delete(ip: string) {
    return this.authorizedHosts.delete(ip)
  }

  allowed(ip: string) {
    const authorizedIPs = this.getAuthorized()
    const authorizedIP = this.isAuthorized(ip)
    logger.info('Allowed IPs', {
      ip,
      authorizedIP,
      authorizedIPs,
    })
    return authorizedIP
  }

  remove(socket: Socket) {
    if (config.host.protected) {
      const ip = getSocketIp(socket)
      if (ip && this.allowed(ip)) {
        this.delete(ip)
        this.authenticated = false
        logger.info('Remove IP from auth', {
          ip,
          authorizedIps: this.getAuthorized(),
        })
      }
    }
  }
}

const authHost = new AuthHost()

export default authHost
