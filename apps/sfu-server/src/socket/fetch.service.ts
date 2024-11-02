import { Injectable, Logger } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { HttpService } from '@nestjs/axios'
import { firstValueFrom } from 'rxjs'

@Injectable()
export class FetchService {
  private readonly logger = new Logger(`SFU-${FetchService.name}`)

  constructor(
    private readonly configService: ConfigService,
    private readonly httpService: HttpService,
  ) {}

  async getPeerGeoLocation(ip: string): Promise<any> {
    const endpoint = this.configService.get('IPLookup').getEndpoint(ip)
    this.logger.debug('Get peer geo', { ip, endpoint })

    try {
      const { data } = await firstValueFrom(this.httpService.get(endpoint))
      return data
    } catch (error) {
      this.logger.error('Error fetching geo location', error)
      return {}
    }
  }
}
