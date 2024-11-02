import { Injectable, Logger } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { HttpService } from '@nestjs/axios'
import { RoomService } from './room'
import { Socket } from 'socket.io'
import { firstValueFrom } from 'rxjs'
import { Reply } from '@/common'

@Injectable()
export class HeygenVideoService {
  private readonly logger = new Logger(`SFU-${HeygenVideoService.name}`)

  constructor(
    private readonly configService: ConfigService,
    private readonly roomService: RoomService,
    private readonly httpService: HttpService,
  ) {}

  // https://docs.heygen.com/reference/avatar-list
  async getAvatarList() {
    try {
      const heygenConfig = this.configService.get('heygen')
      if (!heygenConfig.enabled || !heygenConfig.apiKey) {
        return Reply.error('Video AI seems disabled, try later!')
      }

      const response = await firstValueFrom(
        this.httpService.get(`${heygenConfig.basePath}/v1/avatar.list`, {
          headers: {
            'Content-Type': 'application/json',
            'X-Api-Key': heygenConfig.apiKey,
          },
        }),
      )

      // this.logger.debug('getAvatarList', response)

      return Reply.success({ response: response.data.data })
    } catch (error) {
      return Reply.error(error.response?.data?.message || error.message)
    }
  }

  // https://docs.heygen.com/reference/get-voices
  async getVoiceList() {
    try {
      const heygenConfig = this.configService.get('heygen')
      if (!heygenConfig.enabled || !heygenConfig.apiKey) {
        return Reply.error('Video AI seems disabled, try later!')
      }
      const response = await firstValueFrom(
        this.httpService.get(`${heygenConfig.basePath}/v1/voice.list`, {
          headers: {
            'Content-Type': 'application/json',
            'X-Api-Key': heygenConfig.apiKey,
          },
        }),
      )

      // this.logger.debug('getVoiceList', response)

      return Reply.success({ response: response.data.data })
    } catch (error) {
      return Reply.error(error.response?.data?.message || error.message)
    }
  }

  // https://docs.heygen.com/reference/new-session
  async streamingNew(socket: Socket, { quality, avatarId, voiceId }) {
    try {
      const room = this.roomService.getRoom(socket)
      if (!room) {
        return Reply.error('Room not found')
      }

      const heygenConfig = this.configService.get('heygen')
      if (!heygenConfig.enabled || !heygenConfig.apiKey) {
        return Reply.error('Video AI seems disabled, try later!')
      }
      const response = await firstValueFrom(
        this.httpService.post(
          `${heygenConfig.basePath}/v1/streaming.new`,
          {
            quality,
            avatarId,
            voice: voiceId ? { voiceId } : {},
          },
          {
            headers: {
              accept: 'application/json',
              'content-type': 'application/json',
              'X-Api-Key': heygenConfig.apiKey,
            },
          },
        ),
      )

      this.logger.debug('STREAMING NEW', response)

      return Reply.success({ response: response.data })
    } catch (error) {
      return Reply.error(error.response?.data?.message || error.message)
    }
  }

  // https://docs.heygen.com/reference/start-session
  async streamingStart({ session_id, sdp }) {
    try {
      const heygenConfig = this.configService.get('heygen')
      if (!heygenConfig.enabled || !heygenConfig.apiKey) {
        return Reply.error('Video AI seems disabled, try later!')
      }

      const response = await firstValueFrom(
        this.httpService.post(
          `${heygenConfig.basePath}/v1/streaming.start`,
          { session_id, sdp },
          {
            headers: {
              'content-type': 'application/json',
              'X-Api-Key': heygenConfig.apiKey,
            },
          },
        ),
      )

      this.logger.debug('STREAMING START', response.data)

      return Reply.success({ response: response.data })
    } catch (error) {
      return Reply.error(error.response?.data?.message || error.message)
    }
  }

  // https://docs.heygen.com/reference/submit-ice-information
  async streamingICE({ session_id, candidate }) {
    try {
      const heygenConfig = this.configService.get('heygen')
      if (!heygenConfig.enabled || !heygenConfig.apiKey) {
        return Reply.error('Video AI seems disabled, try later!')
      }
      const response = await firstValueFrom(
        this.httpService.post(
          `${heygenConfig.basePath}/v1/streaming.ice`,
          { session_id, candidate },
          {
            headers: {
              'content-type': 'application/json',
              'X-Api-Key': heygenConfig.apiKey,
            },
          },
        ),
      )

      this.logger.debug('STREAMING ICE', response.data)

      return Reply.success({ response: response.data })
    } catch (error) {
      return Reply.error(error.response?.data?.message || error.message)
    }
  }

  // https://docs.heygen.com/reference/send-task
  async streamingTask({ session_id, text }) {
    try {
      const heygenConfig = this.configService.get('heygen')
      if (!heygenConfig.enabled || !heygenConfig.apiKey) {
        return Reply.error('Video AI seems disabled, try later!')
      }
      const response = await firstValueFrom(
        this.httpService.post(
          `${heygenConfig.basePath}/v1/streaming.task`,
          { session_id, text },
          {
            headers: {
              'content-type': 'application/json',
              'X-Api-Key': heygenConfig.apiKey,
            },
          },
        ),
      )

      this.logger.debug('streamingTask', response.data)

      return Reply.success({ response: response.data })
    } catch (error) {
      return Reply.error(error.response?.data?.message || error.message)
    }
  }

  // https://docs.heygen.com/reference/close-session
  async streamingStop(socket: Socket, { session_id }) {
    try {
      const room = this.roomService.getRoom(socket)
      if (!room) {
        return Reply.error('Room not found')
      }
      const heygenConfig = this.configService.get('heygen')
      if (!heygenConfig.enabled || !heygenConfig.apiKey) {
        return Reply.error('Video AI seems disabled, try later!')
      }

      const response = await firstValueFrom(
        this.httpService.post(
          `${heygenConfig.basePath}/v1/streaming.stop`,
          { session_id },
          {
            headers: {
              'content-type': 'application/json',
              'X-Api-Key': heygenConfig.apiKey,
            },
          },
        ),
      )

      this.logger.debug('STREAMING STOP', response.data)

      return Reply.success({ response: response.data })
    } catch (error) {
      return Reply.error(error.response?.data?.message || error.message)
    }
  }
}
