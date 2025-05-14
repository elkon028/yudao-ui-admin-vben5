import type { UserInfo } from '@vben/types'

import { requestClient } from '#/api/request'
import { useDictStore } from '#/store'

/**
 * 获取用户信息
 */
export async function getUserInfoApi() {
  return new Promise<UserInfo>((resolve) => {
    requestClient.get<UserVO.Info>('/system/auth/get-permission-info').then(async (userInfo) => {
      const dictStore = useDictStore()
      await dictStore.setDictMap()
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
