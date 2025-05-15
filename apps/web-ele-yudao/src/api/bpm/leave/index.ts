import { requestClient } from '#/api/request'

export type LeaveVO = {
  id: number
  status: number
  type: number
  reason: string
  processInstanceId: string
  startTime: string
  endTime: string
  createTime: string
}

// 创建请假申请
export const createLeave = async (data: LeaveVO) => {
  return await requestClient.post('/bpm/oa/leave/create', data)
}

// 获得请假申请
export const getLeave = async (id: number) => {
  return await requestClient.get(`/bpm/oa/leave/get?id=${id}`)
}

// 获得请假申请分页
export const getLeavePage = async (params: PageParam) => {
  return await requestClient.get('/bpm/oa/leave/page', { params })
}
