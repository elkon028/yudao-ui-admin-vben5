import { registerAs } from '@nestjs/config'

export default registerAs('IPLookup', () => ({
  enabled: false,
  getEndpoint(ip: string) {
    return `https://get.geojs.io/v1/ip/geo/${ip}.json`
  },
}))
