import { requestClient } from '#/api/request'

export interface JobVO {
  id: number
  name: string
  status: number
  handlerName: string
  handlerParam: string
  cronExpression: string
  retryCount: number
  retryInterval: number
  monitorTimeout: number
  createTime: Date
}

// 任务列表
export const getJobPage = (params: PageParam) => {
  return requestClient.get('/infra/job/page', { params })
}

// 任务详情
export const getJob = (id: number) => {
  return requestClient.get(`/infra/job/get?id=${id}`)
}

// 新增任务
export const createJob = (data: JobVO) => {
  return requestClient.post('/infra/job/create', data)
}

// 修改定时任务调度
export const updateJob = (data: JobVO) => {
  return requestClient.put('/infra/job/update', data)
}

// 删除定时任务调度
export const deleteJob = (id: number) => {
  return requestClient.delete(`/infra/job/delete?id=${id}`)
}

// 导出定时任务调度
export const exportJob = (params: any) => {
  return requestClient.download('/infra/job/export-excel', { params })
}

// 任务状态修改
export const updateJobStatus = (id: number, status: number) => {
  return requestClient.put('/infra/job/update-status', { id, status })
}

// 定时任务立即执行一次
export const runJob = (id: number) => {
  return requestClient.put(`/infra/job/trigger?id=${id}`)
}

// 获得定时任务的下 n 次执行时间
export const getJobNextTimes = (id: number) => {
  return requestClient.get(`/infra/job/get_next_times?id=${id}`)
}
