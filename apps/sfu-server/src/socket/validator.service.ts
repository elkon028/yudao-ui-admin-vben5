/* eslint-disable unicorn/prefer-string-raw */
import { Injectable } from '@nestjs/common'

@Injectable()
export class ValidatorService {
  isValidRoomId(roomId: string): boolean {
    return /^[\w-]{5,16}$/.test(roomId)
  }

  isValidFileName(fileName: string) {
    const invalidChars = /[\\/?*|:"<>]/
    return !invalidChars.test(fileName)
  }

  isValidHttpURL(url: string) {
    const parts = [
      '^(https?:\\/\\/)?', // protocol
      '(?:', // Non-capturing group for domain or localhost or IP
      '(?:\\w(?:[\\w-]*\\w)?\\.)+[a-z]{2,}|', // Domain name
      'localhost|', // localhost
      '(?:\\d{1,3}\\.){3}\\d{1,3}', // IP (v4) address
      ')',
      '(:\\d+)?', // Port
      '(\\/[\\w%.~+-]*)*', // Path
      '(\\?[\\w;&%.~+=-]*)?', // Query string
      '(#[\\w-]*)?$', // Hash
    ]

    // 拼接正则表达式并测试输入
    const pattern = new RegExp(parts.join(''), 'i')
    return pattern.test(url)
  }
}
