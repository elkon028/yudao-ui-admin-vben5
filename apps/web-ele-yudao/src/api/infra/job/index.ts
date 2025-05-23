import { requestClient } from '#/api/request'

export namespace InfraJob {
  /** 任务信息 */
  export interface Job {
    id?: number
    name: string
    status: number
    handlerName: string
    handlerParam: string
    cronExpression: string
    retryCount: number
    retryInterval: number
    monitorTimeout: number
    createTime?: Date
  }
}

export const InfraJobApi = {
  /** 查询任务列表 */
  getJobPage(params: PageParam) {
    return requestClient.get<PageResult<InfraJob.Job>>('/infra/job/page', {
      params,
    })
  },

  /** 查询任务详情 */
  getJob(id: number) {
    return requestClient.get<InfraJob.Job>(`/infra/job/get?id=${id}`)
  },

  /** 新增任务 */
  createJob(data: InfraJob.Job) {
    return requestClient.post('/infra/job/create', data)
  },

  /** 修改定时任务调度 */
  updateJob(data: InfraJob.Job) {
    return requestClient.put('/infra/job/update', data)
  },

  /** 删除定时任务调度 */
  deleteJob(id: number) {
    return requestClient.delete(`/infra/job/delete?id=${id}`)
  },

  /** 导出定时任务调度 */
  exportJob(params: any) {
    return requestClient.download('/infra/job/export-excel', { params })
  },

  /** 任务状态修改 */
  updateJobStatus(id: number, status: number) {
    const params = {
      id,
      status,
    }
    return requestClient.put('/infra/job/update-status', { params })
  },

  /** 定时任务立即执行一次 */
  runJob(id: number) {
    return requestClient.put(`/infra/job/trigger?id=${id}`)
  },

  /** 获得定时任务的下 n 次执行时间 */
  getJobNextTimes(id: number) {
    return requestClient.get(`/infra/job/get_next_times?id=${id}`)
  },
}
