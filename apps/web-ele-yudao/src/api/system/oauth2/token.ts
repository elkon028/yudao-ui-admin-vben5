import { requestClient } from '#/api/request'

export interface OAuth2TokenVO {
  id: number
  accessToken: string
  refreshToken: string
  userId: number
  userType: number
  clientId: string
  createTime: Date
  expiresTime: Date
}

// 查询 token列表
export const getAccessTokenPage = (params: PageParam) => {
  return requestClient.get({ url: '/system/oauth2-token/page', params })
}

// 删除 token
export const deleteAccessToken = (accessToken: string) => {
  return requestClient.delete({ url: `/system/oauth2-token/delete?accessToken=${accessToken}` })
}
