import { requestClient } from '#/api/request'

export namespace SystemRole {
  /** 角色信息 */
  export interface Role {
    id?: number
    name: string
    code: string
    sort: number
    status: number
    type: number
    dataScope: number
    dataScopeDeptIds: number[]
    createTime?: Date
  }
}

export const SystemRoleApi = {
  /** 查询角色列表 */
  getRolePage(params: PageParam) {
    return requestClient.get<PageResult<SystemRole.Role>>('/system/role/page', { params })
  },

  /** 查询角色（精简)列表 */
  getSimpleRoleList() {
    return requestClient.get<SystemRole.Role[]>('/system/role/simple-list')
  },

  /** 查询角色详情 */
  getRole(id: number) {
    return requestClient.get<SystemRole.Role>(`/system/role/get?id=${id}`)
  },

  /** 新增角色 */
  createRole(data: SystemRole.Role) {
    return requestClient.post('/system/role/create', data)
  },

  /** 修改角色 */
  updateRole(data: SystemRole.Role) {
    return requestClient.put('/system/role/update', data)
  },

  /** 删除角色 */
  deleteRole(id: number) {
    return requestClient.delete(`/system/role/delete?id=${id}`)
  },

  /** 导出角色 */
  exportRole(params: any) {
    return requestClient.download('/system/role/export-excel', {
      params,
    })
  },
}
