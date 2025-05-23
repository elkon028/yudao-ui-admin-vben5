import { requestClient } from '#/api/request'

export namespace SystemSmsChannel {
  /** 短信渠道信息 */
  export interface SmsChannel {
    id?: number
    code: string
    status: number
    signature: string
    remark: string
    apiKey: string
    apiSecret: string
    callbackUrl: string
    createTime?: Date
  }
}

export const SystemSmsChannelApi = {
  /** 查询短信渠道列表 */
  getSmsChannelPage(params: PageParam) {
    return requestClient.get<PageResult<SystemSmsChannel.SmsChannel>>('/system/sms-channel/page', { params })
  },

  /** 获得短信渠道精简列表 */
  getSimpleSmsChannelList() {
    return requestClient.get<SystemSmsChannel.SmsChannel[]>('/system/sms-channel/simple-list')
  },

  /** 查询短信渠道详情 */
  getSmsChannel(id: number) {
    return requestClient.get<SystemSmsChannel.SmsChannel>(`/system/sms-channel/get?id=${id}`)
  },

  /** 新增短信渠道 */
  createSmsChannel(data: SystemSmsChannel.SmsChannel) {
    return requestClient.post('/system/sms-channel/create', data)
  },

  /** 修改短信渠道 */
  updateSmsChannel(data: SystemSmsChannel.SmsChannel) {
    return requestClient.put('/system/sms-channel/update', data)
  },

  /** 删除短信渠道 */
  deleteSmsChannel(id: number) {
    return requestClient.delete(`/system/sms-channel/delete?id=${id}`)
  },

  /** 导出短信渠道 */
  exportSmsChannel(params: any) {
    return requestClient.download('/system/sms-channel/export', { params })
  },
}
