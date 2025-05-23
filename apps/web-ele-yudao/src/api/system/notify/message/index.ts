import { requestClient } from '#/api/request'

export namespace SystemNotifyMessage {
  /** 站内信消息信息 */
  export interface NotifyMessage {
    id: number
    userId: number
    userType: number
    templateId: number
    templateCode: string
    templateNickname: string
    templateContent: string
    templateType: number
    templateParams: string
    readStatus: boolean
    readTime: Date
    createTime: Date
  }
}

export const SystemNotifyMessageApi = {
  /** 查询站内信消息列表 */
  getNotifyMessagePage(params: PageParam) {
    return requestClient.get<PageResult<SystemNotifyMessage.NotifyMessage>>('/system/notify-message/page', {
      params,
    })
  },

  /** 获得我的站内信分页 */
  getMyNotifyMessagePage(params: PageParam) {
    return requestClient.get<PageResult<SystemNotifyMessage.NotifyMessage>>('/system/notify-message/my-page', {
      params,
    })
  },

  /** 批量标记已读 */
  updateNotifyMessageRead(ids: number[]) {
    return requestClient.put(
      '/system/notify-message/update-read',
      {},
      {
        params: { ids },
      },
    )
  },

  /** 标记所有站内信为已读 */
  updateAllNotifyMessageRead() {
    return requestClient.put('/system/notify-message/update-all-read')
  },

  /** 获取当前用户的最新站内信列表 */
  getUnreadNotifyMessageList() {
    return requestClient.get<SystemNotifyMessage.NotifyMessage[]>('/system/notify-message/get-unread-list')
  },

  /** 获得当前用户的未读站内信数量 */
  getUnreadNotifyMessageCount() {
    return requestClient.get<number>('/system/notify-message/get-unread-count')
  },
}
