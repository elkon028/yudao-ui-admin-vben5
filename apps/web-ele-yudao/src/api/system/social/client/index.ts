import { requestClient } from '#/api/request'

export namespace SystemSocialClient {
  /** 社交客户端信息 */
  export interface SocialClient {
    id?: number
    name: string
    socialType: number
    userType: number
    clientId: string
    clientSecret: string
    agentId?: string
    status: number
    createTime?: Date
  }
}

export const SystemSocialClientApi = {
  /** 查询社交客户端列表 */
  getSocialClientPage(params: PageParam) {
    return requestClient.get<PageResult<SystemSocialClient.SocialClient>>('/system/social-client/page', { params })
  },

  /** 查询社交客户端详情 */
  getSocialClient(id: number) {
    return requestClient.get<SystemSocialClient.SocialClient>(`/system/social-client/get?id=${id}`)
  },

  /** 新增社交客户端 */
  createSocialClient(data: SystemSocialClient.SocialClient) {
    return requestClient.post('/system/social-client/create', data)
  },

  /** 修改社交客户端 */
  updateSocialClient(data: SystemSocialClient.SocialClient) {
    return requestClient.put('/system/social-client/update', data)
  },

  /** 删除社交客户端 */
  deleteSocialClient(id: number) {
    return requestClient.delete(`/system/social-client/delete?id=${id}`)
  },
}
