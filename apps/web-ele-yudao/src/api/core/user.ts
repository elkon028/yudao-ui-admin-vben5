import type { UserInfo } from '@vben/types'

import { requestClient } from '#/api/request'
import { useDictStore } from '#/store'

export namespace UserPermissionVO {
  export interface BasicUser {
    /**
     * 用户Id
     */
    id: number
    /**
     * 部门Id
     */
    deptId: number
    /**
     * 头像
     */
    avatar: string
    /**
     * 用户昵称
     */
    nickname: string
    email: string
  }

  /** 用户信息 */
  export interface Info {
    user: BasicUser
    /**
     * 角色列表
     */
    roles: string[]
    /**
     * 菜单列表
     */
    menus: string[]
    /**
     * 权限列表
     */
    permissions: string[]
  }
}

/**
 * 获取用户信息
 */
export async function getUserInfoApi() {
  return new Promise<UserInfo>((resolve) => {
    requestClient.get<UserPermissionVO.Info>('/system/auth/get-permission-info').then(async (userInfo) => {
      const dictStore = useDictStore()
      await dictStore.setDictMap()
      resolve({
        deptId: userInfo.user.deptId,
        avatar: userInfo.user.avatar,
        userId: String(userInfo.user.id),
        email: userInfo.user.email,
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
