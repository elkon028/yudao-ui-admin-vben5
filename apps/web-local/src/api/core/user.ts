import type { UserInfo } from '@vben/types'

import { requestClient } from '#/api/request'
/**
 * 获取登录用户信息
 */
export async function getUserInfoApi() {
  return requestClient.post<UserInfo>('/v1/auth/info')
}

const userApi = {
  info: async (pk: number) => {
    return requestClient.get(`/v1/sys/users/${pk}`)
  },
  list: async (data?: KeyValue) => {
    return requestClient.post('/v1/sys/users', data)
  },
  create: async (data?: KeyValue) => {
    return requestClient.post('/v1/sys/users/create', data)
  },
  update: async (data?: KeyValue) => {
    return requestClient.post('/v1/sys/users/update', data)
  },
  delete: async (pk: number | number[]) => {
    pk = Array.isArray(pk) ? pk : [pk]
    return requestClient.post('/v1/sys/users/delete', { pk })
  },
  kick: async (pk: number | number[]) => {
    pk = Array.isArray(pk) ? pk : [pk]
    return requestClient.post('/v1/sys/users/kick', { pk })
  },
  setAttrs: async (data: KeyValue) => {
    return requestClient.post('/v1/sys/users/set-attrs', data)
  },
  avatar: async (data: KeyValue) => {
    return requestClient.post('/v1/sys/users/avatar', data)
  },
}

export { userApi }
