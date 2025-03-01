import type { UserInfo } from '@vben/types'

import { requestClient } from '#/api/request'

/**
 * 获取用户信息
 */
export async function getUserInfoApi() {
  return new Promise<UserInfo>((resolve) => {
    requestClient.get<UserVO.Info>('/system/auth/get-permission-info').then((userInfo) => {
      resolve({
        deptId: userInfo.user.deptId,
        avatar: userInfo.user.avatar,
        userId: String(userInfo.user.id),
        realName: userInfo.user.nickname,
        menus: userInfo.menus,
        roles: userInfo.roles,
        accessCodes: userInfo.permissions,
        desc: '',
        homePath: '',
        token: '',
        username: '',
      } as UserInfo)
    })
  })
}
