import { requestClient } from '#/api/request'

export namespace SystemUserProfile {
  /** 用户个人中心信息 */
  export interface UserProfileRespVO {
    id: number
    username: string
    nickname: string
    email?: string
    mobile?: string
    sex?: number
    avatar?: string
    loginIp: string
    loginDate: string
    createTime: string
    roles: any[]
    dept: any
    posts: any[]
  }

  /** 更新密码请求 */
  export interface UpdatePasswordReqVO {
    oldPassword: string
    newPassword: string
  }

  /** 更新个人信息请求 */
  export interface UpdateProfileReqVO {
    nickname?: string
    email?: string
    mobile?: string
    sex?: number
    avatar?: string
  }
}

export const SystemUserProfileApi = {
  /** 获取登录用户信息 */
  getUserProfile() {
    return requestClient.get<SystemUserProfile.UserProfileRespVO>('/system/user/profile/get')
  },

  /** 修改用户个人信息 */
  updateUserProfile(data: SystemUserProfile.UpdateProfileReqVO) {
    return requestClient.put('/system/user/profile/update', data)
  },

  /** 修改用户个人密码 */
  updateUserPassword(data: SystemUserProfile.UpdatePasswordReqVO) {
    return requestClient.put('/system/user/profile/update-password', data)
  },
}
