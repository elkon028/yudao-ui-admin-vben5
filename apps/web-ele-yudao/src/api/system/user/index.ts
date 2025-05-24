import { requestClient } from '#/api/request'

export namespace SystemUser {
  /** 用户信息 */
  export interface User {
    id?: number
    username: string
    nickname: string
    deptId: number
    postIds: string[]
    email: string
    mobile: string
    sex: number
    avatar: string
    loginIp: string
    status: number
    remark: string
    createTime?: Date
  }
}

export const SystemUserApi = {
  /** 查询用户管理列表 */
  getUserPage(params: PageParam) {
    return requestClient.get<PageResult<SystemUser.User>>('/system/user/page', { params })
  },

  /** 查询用户详情 */
  getUser(id: number) {
    return requestClient.get<SystemUser.User>(`/system/user/get?id=${id}`)
  },

  /** 新增用户 */
  createUser(data: SystemUser.User) {
    return requestClient.post('/system/user/create', data)
  },

  /** 修改用户 */
  updateUser(data: SystemUser.User) {
    return requestClient.put('/system/user/update', data)
  },

  /** 删除用户 */
  deleteUser(id: number) {
    return requestClient.delete(`/system/user/delete?id=${id}`)
  },

  /** 导出用户 */
  exportUser(params: any) {
    return requestClient.download('/system/user/export', { params })
  },

  /** 下载用户导入模板 */
  importUserTemplate() {
    return requestClient.download('/system/user/get-import-template')
  },

  /** 导入用户 */
  importUser(file: File, updateSupport: boolean) {
    return requestClient.upload('/system/user/import', {
      file,
      updateSupport,
    })
  },

  /** 用户密码重置 */
  resetUserPassword(id: number, password: string) {
    return requestClient.put('/system/user/update-password', { id, password })
  },

  /** 用户状态修改 */
  updateUserStatus(id: number, status: number) {
    return requestClient.put('/system/user/update-status', { id, status })
  },

  /** 获取用户精简信息列表 */
  getSimpleUserList(ids?: number[]) {
    return requestClient.get<SystemUser.User[]>('/system/user/simple-list', { params: { ids } })
  },
}
