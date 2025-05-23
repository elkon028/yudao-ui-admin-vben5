import { requestClient } from '#/api/request'

export namespace SystemMailLog {
  /** 邮件日志 */
  export interface MailLog {
    id: number
    userId: number
    userType: number
    toMail: string
    accountId: number
    fromMail: string
    templateId: number
    templateCode: string
    templateNickname: string
    templateTitle: string
    templateContent: string
    templateParams: string
    sendStatus: number
    sendTime: string
    sendMessageId: string
    sendException: string
    createTime: string
  }
}

export const SystemMailLogApi = {
  /** 查询邮件日志列表 */
  getMailLogPage(params: PageParam) {
    return requestClient.get<PageResult<SystemMailLog.MailLog>>('/system/mail-log/page', { params })
  },

  /** 查询邮件日志详情 */
  getMailLog(id: number) {
    return requestClient.get<SystemMailLog.MailLog>(`/system/mail-log/get?id=${id}`)
  },

  /** 重新发送邮件 */
  resendMail(id: number) {
    return requestClient.put(`/system/mail-log/resend?id=${id}`)
  },
}
