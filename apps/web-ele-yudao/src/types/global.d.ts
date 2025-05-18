export {}
declare module '@vben/types' {
  /** 添加属性 accessCodes  */
  interface UserInfo {
    homePath: string
    menus: RouteRecordRaw[]
    accessCodes: string[]
  }

  /** 路由元信息 */
  interface AppRouteRecordRaw extends Omit<RouteRecordRaw, 'meta'> {
    children?: AppRouteRecordRaw[]
    component?: any
    componentName?: string
    components?: any
    fullPath?: string
    icon?: string
    id?: any
    keepAlive?: boolean
    meta: RouteMeta
    name: string
    parentId?: number
    props?: any
    sort?: number
    visible?: boolean
  }

  /** 权限信息 */
  interface AuthPermissionInfo {
    user: UserInfo
    roles: string[]
    permissions: string[]
    menus: AppRouteRecordRaw[]
  }
}

declare global {
  /** 全局声明 */

  interface Fn<T = any> {
    (...arg: T[]): T
  }

  /** key/value 类型 */
  interface Recordable<T = any> {
    [key: string]: T
  }

  interface IResponse<T = any> {
    code: string
    data: T extends any ? T : any & T
  }

  interface PageParam {
    pageSize?: number
    pageNo?: number
  }

  // 分页数据公共返回
  interface PageResult<T> {
    list: T // 数据
    total: number // 总量
  }
}
