import { requestClient } from '#/api/request'

export namespace SystemLoginLog {
  /** 登录日志信息 */
  export interface LoginLog {
    id: number
    logType: number
    traceId: number
    userId: number
    userType: number
    username: string
    result: number
    status: number
    userIp: string
    userAgent: string
    createTime: string
  }
}

export const SystemLoginLogApi = {
  /** 查询登录日志列表 */
  getLoginLogPage(params: PageParam) {
    return requestClient.get<PageResult<SystemLoginLog.LoginLog>>('/system/login-log/page', { params })
  },

  /** 导出登录日志 */
  exportLoginLog(params: any) {
    return requestClient.download('/system/login-log/export-excel', { params })
  },
}
