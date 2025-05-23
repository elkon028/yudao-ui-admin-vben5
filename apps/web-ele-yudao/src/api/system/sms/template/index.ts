import { requestClient } from '#/api/request'

export namespace SystemSmsTemplate {
  /** 短信模板信息 */
  export interface SmsTemplate {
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

  /** 发送短信请求 */
  export interface SmsSendReqVO {
    mobile: string
    templateCode: string
    templateParams: Record<string, any>
  }
}

export const SystemSmsTemplateApi = {
  /** 查询短信模板列表 */
  getSmsTemplatePage(params: PageParam) {
    return requestClient.get<PageResult<SystemSmsTemplate.SmsTemplate>>('/system/sms-template/page', { params })
  },

  /** 查询短信模板详情 */
  getSmsTemplate(id: number) {
    return requestClient.get<SystemSmsTemplate.SmsTemplate>(`/system/sms-template/get?id=${id}`)
  },

  /** 新增短信模板 */
  createSmsTemplate(data: SystemSmsTemplate.SmsTemplate) {
    return requestClient.post('/system/sms-template/create', data)
  },

  /** 修改短信模板 */
  updateSmsTemplate(data: SystemSmsTemplate.SmsTemplate) {
    return requestClient.put('/system/sms-template/update', data)
  },

  /** 删除短信模板 */
  deleteSmsTemplate(id: number) {
    return requestClient.delete(`/system/sms-template/delete?id=${id}`)
  },

  /** 导出短信模板 */
  exportSmsTemplate(params: any) {
    return requestClient.download('/system/sms-template/export-excel', {
      params,
    })
  },

  /** 发送短信 */
  sendSms(data: SystemSmsTemplate.SmsSendReqVO) {
    return requestClient.post('/system/sms-template/send-sms', data)
  },
}
