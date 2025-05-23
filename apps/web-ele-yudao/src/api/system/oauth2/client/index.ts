import { requestClient } from '#/api/request'

export namespace SystemOAuth2Client {
  /** OAuth2.0 客户端信息 */
  export interface OAuth2Client {
    id?: number
    clientId: string
    secret: string
    name: string
    logo: string
    description: string
    status: number
    accessTokenValiditySeconds: number
    refreshTokenValiditySeconds: number
    redirectUris: string[]
    autoApprove: boolean
    authorizedGrantTypes: string[]
    scopes: string[]
    authorities: string[]
    resourceIds: string[]
    additionalInformation: string
    isAdditionalInformationJson: boolean
    createTime?: Date
  }
}

export const SystemOAuth2ClientApi = {
  /** 查询 OAuth2.0 客户端列表 */
  getOAuth2ClientPage(params: PageParam) {
    return requestClient.get<PageResult<SystemOAuth2Client.OAuth2Client>>('/system/oauth2-client/page', { params })
  },

  /** 查询 OAuth2.0 客户端详情 */
  getOAuth2Client(id: number) {
    return requestClient.get<SystemOAuth2Client.OAuth2Client>(`/system/oauth2-client/get?id=${id}`)
  },

  /** 新增 OAuth2.0 客户端 */
  createOAuth2Client(data: SystemOAuth2Client.OAuth2Client) {
    return requestClient.post('/system/oauth2-client/create', data)
  },

  /** 修改 OAuth2.0 客户端 */
  updateOAuth2Client(data: SystemOAuth2Client.OAuth2Client) {
    return requestClient.put('/system/oauth2-client/update', data)
  },

  /** 删除 OAuth2.0 客户端 */
  deleteOAuth2Client(id: number) {
    return requestClient.delete(`/system/oauth2-client/delete?id=${id}`)
  },
}
