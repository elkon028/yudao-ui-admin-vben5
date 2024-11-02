import { registerAs } from '@nestjs/config'

export default registerAs('chatGPT', () => ({
  enabled: false,
  model: 'gpt-3.5-turbo',
  basePath: 'https://api.openai.com/v1/',
  apiKey: '',
  maxTokens: 1000,
  temperature: 0,
}))
