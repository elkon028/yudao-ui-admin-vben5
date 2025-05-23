import { requestClient } from '#/api/request'

export namespace InfraApiAccessLog {
  /** API 访问日志信息 */
  export interface ApiAccessLog {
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
    beginTime: string
    endTime: string
    duration: number
    resultCode: number
    resultMsg: string
    createTime: string
  }
}

export const InfraApiAccessLogApi = {
  /** 查询 API 访问日志列表 */
  getApiAccessLogPage(params: PageParam) {
    return requestClient.get<PageResult<InfraApiAccessLog.ApiAccessLog>>('/infra/api-access-log/page', { params })
  },

  /** 导出 API 访问日志 */
  exportApiAccessLog(params: any) {
    return requestClient.download('/infra/api-access-log/export-excel', {
      params,
    })
  },
}
