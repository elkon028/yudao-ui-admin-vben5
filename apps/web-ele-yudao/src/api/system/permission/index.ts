import { requestClient } from '#/api/request'

export namespace SystemPermission {
  /** 分配用户角色请求 */
  export interface AssignUserRoleReqVO {
    userId: number
    roleIds: number[]
  }

  /** 分配角色菜单请求 */
  export interface AssignRoleMenuReqVO {
    roleId: number
    menuIds: number[]
  }

  /** 分配角色数据权限请求 */
  export interface AssignRoleDataScopeReqVO {
    roleId: number
    dataScope: number
    dataScopeDeptIds: number[]
  }
}

export const SystemPermissionApi = {
  /** 查询角色拥有的菜单权限 */
  getRoleMenuList(roleId: number) {
    return requestClient.get(`/system/permission/list-role-menus?roleId=${roleId}`)
  },

  /** 赋予角色菜单权限 */
  assignRoleMenu(data: SystemPermission.AssignRoleMenuReqVO) {
    return requestClient.post('/system/permission/assign-role-menu', data)
  },

  /** 赋予角色数据权限 */
  assignRoleDataScope(data: SystemPermission.AssignRoleDataScopeReqVO) {
    return requestClient.post('/system/permission/assign-role-data-scope', data)
  },

  /** 查询用户拥有的角色数组 */
  getUserRoleList(userId: number) {
    return requestClient.get(`/system/permission/list-user-roles?userId=${userId}`)
  },

  /** 赋予用户角色 */
  assignUserRole(data: SystemPermission.AssignUserRoleReqVO) {
    return requestClient.post('/system/permission/assign-user-role', data)
  },
}
