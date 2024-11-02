import { registerAs } from '@nestjs/config'

export default registerAs('recording', () => ({
  enabled: false,
  endpoint: '',
  dir: 'rec',
}))
