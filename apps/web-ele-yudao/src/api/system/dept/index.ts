import { requestClient } from '#/api/request'

export namespace SystemDept {
  /** 部门信息 */
  export interface Dept {
    id?: number
    name: string
    parentId?: number
    status: number
    sort: number
    leaderUserId: number
    phone: string
    email: string
    createTime: Date
    children?: Dept[]
  }
}
export const SystemDeptApi = {
  /** 查询部门（精简)列表 */
  getSimpleDeptList() {
    return requestClient.get<SystemDept.Dept[]>('/system/dept/simple-list')
  },

  /** 查询部门列表 */
  getDeptList() {
    return requestClient.get('/system/dept/list')
  },

  /** 查询部门详情 */
  getDept(id: number) {
    return requestClient.get<SystemDept.Dept>(`/system/dept/get?id=${id}`)
  },

  /** 新增部门 */
  createDept(data: SystemDept.Dept) {
    return requestClient.post('/system/dept/create', data)
  },

  /** 修改部门 */
  updateDept(data: SystemDept.Dept) {
    return requestClient.put('/system/dept/update', data)
  },

  /** 删除部门 */
  deleteDept(id: number) {
    return requestClient.delete(`/system/dept/delete?id=${id}`)
  },
}
