import { requestClient } from '#/api/request'

export namespace InfraJobLog {
  /** 任务日志信息 */
  export interface JobLog {
    id?: number
    jobId: number
    handlerName: string
    handlerParam: string
    cronExpression: string
    executeIndex: string
    beginTime: Date
    endTime: Date
    duration: string
    status: number
    createTime?: string
    result: string
  }
}

export const InfraJobLogApi = {
  /** 查询任务日志列表 */
  getJobLogPage(params: PageParam) {
    return requestClient.get<PageResult<InfraJobLog.JobLog>>('/infra/job-log/page', { params })
  },

  /** 查询任务日志详情 */
  getJobLog(id: number) {
    return requestClient.get<InfraJobLog.JobLog>(`/infra/job-log/get?id=${id}`)
  },

  /** 导出定时任务日志 */
  exportJobLog(params: any) {
    return requestClient.download('/infra/job-log/export-excel', { params })
  },
}
