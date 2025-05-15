import { requestClient } from '#/api/request'

export interface SmsLogVO {
  id: null | number
  channelId: null | number
  channelCode: string
  templateId: null | number
  templateCode: string
  templateType: null | number
  templateContent: string
  templateParams: Map<string, object> | null
  apiTemplateId: string
  mobile: string
  userId: null | number
  userType: null | number
  sendStatus: null | number
  sendTime: Date | null
  apiSendCode: string
  apiSendMsg: string
  apiRequestId: string
  apiSerialNo: string
  receiveStatus: null | number
  receiveTime: Date | null
  apiReceiveCode: string
  apiReceiveMsg: string
  createTime: Date | null
}

// 查询短信日志列表
export const getSmsLogPage = (params: PageParam) => {
  return requestClient.get({ url: '/system/sms-log/page', params })
}

// 导出短信日志
export const exportSmsLog = (params) => {
  return requestClient.download({ url: '/system/sms-log/export-excel', params })
}
