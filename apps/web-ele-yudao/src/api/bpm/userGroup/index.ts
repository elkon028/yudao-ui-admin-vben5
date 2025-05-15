import { requestClient } from '#/api/request'

export type UserGroupVO = {
  id: number
  name: string
  description: string
  userIds: number[]
  status: number
  remark: string
  createTime: string
}

// 创建用户组
export const createUserGroup = async (data: UserGroupVO) => {
  return await requestClient.post('/bpm/user-group/create', data)
}

// 更新用户组
export const updateUserGroup = async (data: UserGroupVO) => {
  return await requestClient.put('/bpm/user-group/update', data)
}

// 删除用户组
export const deleteUserGroup = async (id: number) => {
  return await requestClient.delete(`/bpm/user-group/delete?id=${id}`)
}

// 获得用户组
export const getUserGroup = async (id: number) => {
  return await requestClient.get(`/bpm/user-group/get?id=${id}`)
}

// 获得用户组分页
export const getUserGroupPage = async (params: Recordable) => {
  return await requestClient.get('/bpm/user-group/page', { params })
}

// 获取用户组精简信息列表
export const getUserGroupSimpleList = async () => {
  return await requestClient.get('/bpm/user-group/simple-list')
}
