import { registerAs } from '@nestjs/config'

export default registerAs('jwt', () => ({
  secret: 'mmRBcidpVpcxxHWiVzhqehmeWiv5APTHsOCkfuwIzq8',
  expiresIn: '7d',
}))
