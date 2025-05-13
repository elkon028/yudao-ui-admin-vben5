import { requestClient } from '#/api/request'

export interface DeptVO {
  id?: number
  name: string
  parentId: number
  status: number
  sort: number
  leaderUserId: number
  phone: string
  email: string
  createTime: number
}

// 查询部门（精简)列表
export const getSimpleDeptList = async (): Promise<DeptVO[]> => {
  return await requestClient.get('/system/dept/simple-list')
}

// 查询部门列表
export const getDeptPage = async (params: PageParam) => {
  return await requestClient.get('/system/dept/list', { params })
}

// 查询部门详情
export const getDept = async (id: number) => {
  return await requestClient.get(`/system/dept/get?id=${id}`)
}

// 新增部门
export const createDept = async (data: DeptVO) => {
  return await requestClient.post('/system/dept/create', data)
}

// 修改部门
export const updateDept = async (data: DeptVO) => {
  return await requestClient.put('/system/dept/update', data)
}

// 删除部门
export const deleteDept = async (id: number) => {
  return await requestClient.delete(`/system/dept/delete?id=${id}`)
}
