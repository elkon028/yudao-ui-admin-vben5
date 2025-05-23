import { requestClient } from '#/api/request'

export namespace SystemNotifyTemplate {
  /** 站内信模板信息 */
  export interface NotifyTemplate {
    id?: number
    name: string
    nickname: string
    code: string
    content: string
    type?: number
    params: string[]
    status: number
    remark: string
  }

  /** 发送站内信请求 */
  export interface NotifySendReqVO {
    userId: number
    userType: number
    templateCode: string
    templateParams: Record<string, any>
  }
}

export const SystemNotifyTemplateApi = {
  /** 查询站内信模板列表 */
  getNotifyTemplatePage(params: PageParam) {
    return requestClient.get<PageResult<SystemNotifyTemplate.NotifyTemplate>>('/system/notify-template/page', {
      params,
    })
  },

  /** 查询站内信模板详情 */
  getNotifyTemplate(id: number) {
    return requestClient.get<SystemNotifyTemplate.NotifyTemplate>(`/system/notify-template/get?id=${id}`)
  },

  /** 新增站内信模板 */
  createNotifyTemplate(data: SystemNotifyTemplate.NotifyTemplate) {
    return requestClient.post('/system/notify-template/create', data)
  },

  /** 修改站内信模板 */
  updateNotifyTemplate(data: SystemNotifyTemplate.NotifyTemplate) {
    return requestClient.put('/system/notify-template/update', data)
  },

  /** 删除站内信模板 */
  deleteNotifyTemplate(id: number) {
    return requestClient.delete(`/system/notify-template/delete?id=${id}`)
  },

  /** 导出站内信模板 */
  exportNotifyTemplate(params: any) {
    return requestClient.download('/system/notify-template/export-excel', {
      params,
    })
  },

  /** 发送站内信 */
  sendNotify(data: SystemNotifyTemplate.NotifySendReqVO) {
    return requestClient.post('/system/notify-template/send-notify', data)
  },
}
