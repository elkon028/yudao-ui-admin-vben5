import { requestClient } from '#/api/request'

export interface MailTemplateVO {
  id: number
  name: string
  code: string
  accountId: number
  nickname: string
  title: string
  content: string
  params: string
  status: number
  remark: string
}

export interface MailSendReqVO {
  mail: string
  templateCode: string
  templateParams: Map<string, object>
}

// 查询邮件模版列表
export const getMailTemplatePage = async (params: PageParam) => {
  return await requestClient.get({ url: '/system/mail-template/page', params })
}

// 查询邮件模版详情
export const getMailTemplate = async (id: number) => {
  return await requestClient.get({ url: `/system/mail-template/get?id=${id}` })
}

// 新增邮件模版
export const createMailTemplate = async (data: MailTemplateVO) => {
  return await requestClient.post({ url: '/system/mail-template/create', data })
}

// 修改邮件模版
export const updateMailTemplate = async (data: MailTemplateVO) => {
  return await requestClient.put({ url: '/system/mail-template/update', data })
}

// 删除邮件模版
export const deleteMailTemplate = async (id: number) => {
  return await requestClient.delete({ url: `/system/mail-template/delete?id=${id}` })
}

// 发送邮件
export const sendMail = (data: MailSendReqVO) => {
  return requestClient.post({ url: '/system/mail-template/send-mail', data })
}
