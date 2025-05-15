import { requestClient } from '#/api/request'

export interface JobLogVO {
  id: number
  jobId: number
  handlerName: string
  handlerParam: string
  cronExpression: string
  executeIndex: string
  beginTime: Date
  endTime: Date
  duration: string
  status: number
  createTime: string
  result: string
}

// 任务日志列表
export const getJobLogPage = (params: PageParam) => {
  return requestClient.get('/infra/job-log/page', { params })
}

// 任务日志详情
export const getJobLog = (id: number) => {
  return requestClient.get(`/infra/job-log/get?id=${id}`)
}

// 导出定时任务日志
export const exportJobLog = (params: any) => {
  return requestClient.download('/infra/job-log/export-excel', { params })
}
