import { requestClient } from '#/api/request'

export namespace SystemMenu {
  /** 菜单信息 */
  export interface Menu {
    id: number
    name: string
    permission: string
    type: number
    sort: number
    parentId: number
    path: string
    icon: string
    component: string
    componentName?: string
    status: number
    visible: boolean
    keepAlive: boolean
    alwaysShow?: boolean
    createTime: Date
  }
}

export const SystemMenuApi = {
  /** 查询菜单（精简）列表 */
  getSimpleMenusList() {
    return requestClient.get<SystemMenu.Menu[]>('/system/menu/simple-list')
  },

  /** 查询菜单列表 */
  getMenuList(params?: Record<string, any>) {
    return requestClient.get<SystemMenu.Menu[]>('/system/menu/list', {
      params,
    })
  },

  /** 获取菜单详情 */
  getMenu(id: number) {
    return requestClient.get<SystemMenu.Menu>(`/system/menu/get?id=${id}`)
  },

  /** 新增菜单 */
  createMenu(data: SystemMenu.Menu) {
    return requestClient.post('/system/menu/create', data)
  },

  /** 修改菜单 */
  updateMenu(data: SystemMenu.Menu) {
    return requestClient.put('/system/menu/update', data)
  },

  /** 删除菜单 */
  deleteMenu(id: number) {
    return requestClient.delete(`/system/menu/delete?id=${id}`)
  },
}
