import { Injectable, Logger, NotFoundException, UnauthorizedException } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { HttpService } from '@nestjs/axios'
import { JwtService } from '@nestjs/jwt'
import { UsersService } from '@/web/users.service'
import { firstValueFrom } from 'rxjs'

import * as utils from '@/utils'

@Injectable()
export class AuthService {
  private readonly logger = new Logger(`SFU-${AuthService.name}`)

  constructor(
    private readonly configService: ConfigService,
    private readonly usersService: UsersService,
    private readonly httpService: HttpService,
    private readonly jwtService: JwtService,
  ) {}

  async signIn(username: string, password: string): Promise<any> {
    const user = await this.usersService.findByUsername(username, true)
    if (!user) {
      throw new NotFoundException()
    }

    if (utils.decrypt(user.password, user.salt) !== password) {
      throw new UnauthorizedException()
    }

    const payload = { id: user.id, username: user.username }
    return {
      accessToken: await this.jwtService.signAsync(payload),
    }
  }

  async isSFUAuthPeer(username: string, password: string): Promise<any> {
    const userAuthConfig = this.configService.get('userAuth')
    if (userAuthConfig.locadAuth && userAuthConfig.usersApiEndpoint) {
      try {
        const { data } = await firstValueFrom(
          this.httpService.post(userAuthConfig.usersApiEndpoint, {
            username,
            password,
            apiSecretKey: userAuthConfig.usersApiSecretKey,
          }),
        )
        return data && data.message === true
      } catch (error: any) {
        this.logger.error('AXIOS isAuthPeer error', error.message)
        return false
      }
    } else {
      const user = await this.usersService.findByUsername(username)
      if (!user) {
        throw new NotFoundException()
      }
      return user
    }
  }

  async isSFURoomAllowedForUser(message: string, username: string, roomId: string) {
    const userAuthConfig = this.configService.get('userAuth')

    this.logger.debug('isRoomAllowedForUser ------>', { message, username, roomId })

    if (userAuthConfig.enabled) {
      const oidcConfig = this.configService.get('oidc')
      const isOIDCEnabled = oidcConfig.enabled
      // Check if allowed room for user from DB...
      if (userAuthConfig.locadAuth && userAuthConfig.usersApiRoomAllowed) {
        try {
          // Using either email or username, as the username can also be an email here.
          const { data } = await firstValueFrom(
            this.httpService.post(userAuthConfig.usersApiRoomAllowed, {
              username,
              roomId,
              apiSecretKey: userAuthConfig.usersApiSecretKey,
            }),
          )
          this.logger.debug('AXIOS isRoomAllowedForUser', { roomId, allowed: true })
          return data && data.message === true
        } catch (error: any) {
          this.logger.error('AXIOS isRoomAllowedForUser error', error.message)
          return false
        }
      }

      const user = await this.usersService.findByUsername(username)

      if (!isOIDCEnabled && !user) {
        this.logger.debug('isRoomAllowedForUser - user not found', username)
        return false
      }

      if (
        isOIDCEnabled ||
        !user.allowedRooms ||
        (user.allowedRooms && (user.allowedRooms.includes('*') || user.allowedRooms.includes(roomId)))
      ) {
        this.logger.debug('isRoomAllowedForUser - user room allowed', roomId)
        return true
      }

      this.logger.debug('isRoomAllowedForUser - user room not allowed', roomId)
      return false
    }

    this.logger.debug('isRoomAllowedForUser - No host protected or user_auth enabled, user room allowed', roomId)
    return true
  }

  async verifySFUToken(room: KeyValue, peerInfo: KeyValue): Promise<boolean> {
    const { peerIp, peerName, peerToken } = peerInfo
    const userAuthConfig = this.configService.get('userAuth')
    if (userAuthConfig.enabled || peerToken) {
      if (peerToken) {
        try {
          const payload = await this.jwtService.verifyAsync(peerToken, {
            secret: this.configService.get('jwt').secret,
          })

          if (!payload) {
            this.logger.warn('Invalid token', peerToken)
            throw new Error('Invalid token')
          }

          const { username, password } = payload

          const isPeerValid = await this.isSFUAuthPeer(username, password)

          if (!isPeerValid) {
            // redirect peer to login page
            this.logger.warn('Invalid peer not authenticated', isPeerValid)
            throw new Error('Invalid peer not authenticated')
          }

          this.logger.debug('HOST PROTECTED - USER AUTH check peer', {
            ip: peerIp,
            peerUsername: username,
            peerPassword: password,
            peerValid: isPeerValid,
          })
        } catch (error: any) {
          this.logger.error('JWT error', {
            error: error.message,
            token: peerToken,
          })
          throw new Error('Invalid token')
        }
      } else {
        if (!userAuthConfig.locadAuth) throw new Error('Invalid token')
      }

      if (!userAuthConfig.locadAuth) {
        const roomAllowedForUser = this.isSFURoomAllowedForUser('[Join]', peerName, room.id)
        if (!roomAllowedForUser) {
          this.logger.warn('Room not allowed for this peer', { peerName, roomId: room.id })
          throw new Error('Room not allowed for this peer')
        }
      }
    }

    return true
  }
}
