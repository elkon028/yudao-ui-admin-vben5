import { requestClient } from '#/api/request'

export interface SmsTemplateVO {
  id?: number
  type?: number
  status: number
  code: string
  name: string
  content: string
  remark: string
  apiTemplateId: string
  channelId?: number
  channelCode?: string
  params?: string[]
  createTime?: Date
}

export interface SendSmsReqVO {
  mobile: string
  templateCode: string
  templateParams: Map<String, Object>
}

// 查询短信模板列表
export const getSmsTemplatePage = (params: PageParam) => {
  return requestClient.get({ url: '/system/sms-template/page', params })
}

// 查询短信模板详情
export const getSmsTemplate = (id: number) => {
  return requestClient.get({ url: '/system/sms-template/get?id=' + id })
}

// 新增短信模板
export const createSmsTemplate = (data: SmsTemplateVO) => {
  return requestClient.post({ url: '/system/sms-template/create', data })
}

// 修改短信模板
export const updateSmsTemplate = (data: SmsTemplateVO) => {
  return requestClient.put({ url: '/system/sms-template/update', data })
}

// 删除短信模板
export const deleteSmsTemplate = (id: number) => {
  return requestClient.delete({ url: '/system/sms-template/delete?id=' + id })
}

// 导出短信模板
export const exportSmsTemplate = (params) => {
  return requestClient.download({
    url: '/system/sms-template/export-excel',
    params,
  })
}

// 发送短信
export const sendSms = (data: SendSmsReqVO) => {
  return requestClient.post({ url: '/system/sms-template/send-sms', data })
}
