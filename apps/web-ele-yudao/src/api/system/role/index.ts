import { requestClient } from '#/api/request'

export interface RoleVO {
  id: number
  name: string
  code: string
  sort: number
  status: number
  type: number
  dataScope: number
  dataScopeDeptIds: number[]
  createTime: Date
}

export interface UpdateStatusReqVO {
  id: number
  status: number
}

// 查询角色列表
export const getRolePage = async (params: PageParam) => {
  return await requestClient.get({ url: '/system/role/page', params })
}

// 查询角色（精简)列表
export const getSimpleRoleList = async (): Promise<RoleVO[]> => {
  return await requestClient.get({ url: '/system/role/simple-list' })
}

// 查询角色详情
export const getRole = async (id: number) => {
  return await requestClient.get({ url: `/system/role/get?id=${id}` })
}

// 新增角色
export const createRole = async (data: RoleVO) => {
  return await requestClient.post({ url: '/system/role/create', data })
}

// 修改角色
export const updateRole = async (data: RoleVO) => {
  return await requestClient.put({ url: '/system/role/update', data })
}

// 修改角色状态
export const updateRoleStatus = async (data: UpdateStatusReqVO) => {
  return await requestClient.put({ url: '/system/role/update-status', data })
}

// 删除角色
export const deleteRole = async (id: number) => {
  return await requestClient.delete({ url: `/system/role/delete?id=${id}` })
}

// 导出角色
export const exportRole = (params) => {
  return requestClient.download({
    url: '/system/role/export-excel',
    params,
  })
}
