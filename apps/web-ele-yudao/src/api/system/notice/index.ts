import { requestClient } from '#/api/request'

export namespace SystemNotice {
  /** 公告信息 */
  export interface Notice {
    id?: number
    title: string
    type: number
    content: string
    status: number
    remark: string
    creator?: string
    createTime?: Date
  }
}

export const SystemNoticeApi = {
  /** 查询公告列表 */
  getNoticePage(params: PageParam) {
    return requestClient.get<PageResult<SystemNotice.Notice>>('/system/notice/page', { params })
  },

  /** 查询公告详情 */
  getNotice(id: number) {
    return requestClient.get<SystemNotice.Notice>(`/system/notice/get?id=${id}`)
  },

  /** 新增公告 */
  createNotice(data: SystemNotice.Notice) {
    return requestClient.post('/system/notice/create', data)
  },

  /** 修改公告 */
  updateNotice(data: SystemNotice.Notice) {
    return requestClient.put('/system/notice/update', data)
  },

  /** 删除公告 */
  deleteNotice(id: number) {
    return requestClient.delete(`/system/notice/delete?id=${id}`)
  },

  /** 推送公告 */
  pushNotice(id: number) {
    return requestClient.post(`/system/notice/push?id=${id}`)
  },
}
