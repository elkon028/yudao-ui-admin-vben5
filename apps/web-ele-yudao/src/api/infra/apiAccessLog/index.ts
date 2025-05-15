import { requestClient } from '#/api/request'

export interface ApiAccessLogVO {
  id: number
  traceId: string
  userId: number
  userType: number
  applicationName: string
  requestMethod: string
  requestParams: string
  responseBody: string
  requestUrl: string
  userIp: string
  userAgent: string
  operateModule: string
  operateName: string
  operateType: number
  beginTime: Date
  endTime: Date
  duration: number
  resultCode: number
  resultMsg: string
  createTime: Date
}

// 查询列表API 访问日志
export const getApiAccessLogPage = (params: PageParam) => {
  return requestClient.get('/infra/api-access-log/page', { params })
}

// 导出API 访问日志
export const exportApiAccessLog = (params: any) => {
  return requestClient.download('/infra/api-access-log/export-excel', { params })
}
