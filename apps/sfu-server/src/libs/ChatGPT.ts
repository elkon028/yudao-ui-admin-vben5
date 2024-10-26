import { OpenAI } from 'openai'

import config from '../config'

const useChatGPT = (): OpenAI => {
  const configuration = {
    basePath: config.chatGPT.basePath,
    apiKey: config.chatGPT.apiKey,
  }
  return new OpenAI(configuration)
}

export default useChatGPT
