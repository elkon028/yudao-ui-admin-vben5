import { OpenAI } from 'openai'
import { Socket } from 'socket.io'
import { Injectable, Logger } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { RoomService } from './room'
import { Reply } from '@/common'

@Injectable()
export class ChatGPTService {
  private readonly logger = new Logger(ChatGPTService.name)
  private chatGPT: OpenAI

  constructor(
    private readonly configService: ConfigService,
    private readonly roomService: RoomService,
  ) {}

  create(): OpenAI {
    const configuration = {
      basePath: this.configService.get('chatGPT.basePath'),
      apiKey: this.configService.get('chatGPT.apiKey'),
    }
    this.chatGPT = new OpenAI(configuration)
    return this.chatGPT
  }

  async getChatGPT(socket: Socket, { time, name, prompt, context }) {
    try {
      const room = this.roomService.getRoom(socket)
      if (!room) {
        return Reply.error('Room not found')
      }

      const chatGPTConfig = this.configService.get('chatGPT')

      if (!chatGPTConfig.enabled) {
        return Reply.error('ChatGPT seems disabled, try later!')
      }

      const chatGPT = this.create()
      // Add the prompt to the context
      context.push({ role: 'user', content: prompt })
      // Call OpenAI's API to generate response
      const completion = await chatGPT.chat.completions.create({
        model: chatGPTConfig.model || 'gpt-3.5-turbo',
        messages: context,
        max_tokens: chatGPTConfig.maxTokens,
        temperature: chatGPTConfig.temperature,
      })
      // Extract message from completion
      const message = completion?.choices[0]?.message?.content?.trim()
      // Add response to context
      context.push({ role: 'assistant', content: message })
      // Log conversation details
      this.logger.debug('ChatGPT', {
        time,
        room,
        name,
        context,
      })
      // Callback response to client
      return Reply.success({ message, context })
    } catch (error: any) {
      return Reply.error(error.message)
    }
  }

  async talkToOpenAI({ text, context }: { context: any; text: string }) {
    const heygenConfig = this.configService.get('heygen')
    if (!heygenConfig.enabled || !heygenConfig.apiKey) {
      throw new Error('Video AI seems disabled, try later!')
    }

    try {
      const systemLimit = heygenConfig.systemLimit
      const arr = {
        messages: [...context, { role: 'system', content: systemLimit }, { role: 'user', content: text }],
        model: 'gpt-3.5-turbo',
      }
      const chatCompletion = await this.chatGPT.chat.completions.create(arr)
      const chatText = chatCompletion?.choices[0]?.message.content
      context.push({ role: 'system', content: chatText }, { role: 'assistant', content: chatText })

      const data = { response: chatText, context }

      this.logger.debug('talkToOpenAI', data)

      return Reply.success(data)
    } catch (error) {
      return Reply.error(error.message)
    }
  }
}
