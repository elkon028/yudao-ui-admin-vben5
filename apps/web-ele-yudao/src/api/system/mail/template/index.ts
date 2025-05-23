import { requestClient } from '#/api/request'

export namespace SystemMailTemplate {
  /** 邮件模版信息 */
  export interface MailTemplate {
    id: number
    name: string
    code: string
    accountId: number
    nickname: string
    title: string
    content: string
    params: string[]
    status: number
    remark: string
    createTime: Date
  }

  /** 邮件发送信息 */
  export interface MailSendReqVO {
    mail: string
    templateCode: string
    templateParams: Record<string, any>
  }
}

export const SystemMailTemplateApi = {
  /** 查询邮件模版列表 */
  getMailTemplatePage(params: PageParam) {
    return requestClient.get<PageResult<SystemMailTemplate.MailTemplate>>('/system/mail-template/page', { params })
  },

  /** 查询邮件模版详情 */
  getMailTemplate(id: number) {
    return requestClient.get<SystemMailTemplate.MailTemplate>(`/system/mail-template/get?id=${id}`)
  },

  /** 新增邮件模版 */
  createMailTemplate(data: SystemMailTemplate.MailTemplate) {
    return requestClient.post('/system/mail-template/create', data)
  },

  /** 修改邮件模版 */
  updateMailTemplate(data: SystemMailTemplate.MailTemplate) {
    return requestClient.put('/system/mail-template/update', data)
  },

  /** 删除邮件模版 */
  deleteMailTemplate(id: number) {
    return requestClient.delete(`/system/mail-template/delete?id=${id}`)
  },

  /** 发送邮件 */
  sendMail(data: SystemMailTemplate.MailSendReqVO) {
    return requestClient.post('/system/mail-template/send-mail', data)
  },
}
