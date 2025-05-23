import { requestClient } from '#/api/request'

export namespace SystemSocialUser {
  /** 社交用户信息 */
  export interface SocialUser {
    id?: number
    type: number
    openid: string
    token: string
    rawTokenInfo: string
    nickname: string
    avatar: string
    rawUserInfo: string
    code: string
    state: string
    createTime?: Date
    updateTime?: Date
  }

  /** 社交绑定请求 */
  export interface SocialUserBindReqVO {
    type: number
    code: string
    state: string
  }

  /** 取消社交绑定请求 */
  export interface SocialUserUnbindReqVO {
    type: number
    openid: string
  }
}

export const SystemSocialUserApi = {
  /** 查询社交用户列表 */
  getSocialUserPage(params: PageParam) {
    return requestClient.get<PageResult<SystemSocialUser.SocialUser>>('/system/social-user/page', { params })
  },

  /** 查询社交用户详情 */
  getSocialUser(id: number) {
    return requestClient.get<SystemSocialUser.SocialUser>(`/system/social-user/get?id=${id}`)
  },

  /** 社交绑定，使用 code 授权码 */
  socialBind(data: SystemSocialUser.SocialUserBindReqVO) {
    return requestClient.post<boolean>('/system/social-user/bind', data)
  },

  /** 取消社交绑定 */
  socialUnbind(data: SystemSocialUser.SocialUserUnbindReqVO) {
    return requestClient.delete<boolean>('/system/social-user/unbind', { data })
  },

  /** 获得绑定社交用户列表 */
  getBindSocialUserList() {
    return requestClient.get<SystemSocialUser.SocialUser[]>('/system/social-user/get-bind-list')
  },
}
