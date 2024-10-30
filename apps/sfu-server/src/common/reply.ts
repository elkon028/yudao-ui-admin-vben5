type ReplyType = {
  code: number
  data: any
  message: string
}

export class Reply {
  static readonly CODE_SUCCESS = 0
  static readonly CODE_ERROR = 1

  static success(data: any, message: string = 'success'): ReplyType {
    return { code: Reply.CODE_SUCCESS, data, message }
  }

  static error(message: string, data: any = null): ReplyType {
    return { code: Reply.CODE_ERROR, data, message }
  }
}
