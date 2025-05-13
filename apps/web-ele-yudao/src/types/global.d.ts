export {}
declare module '@vben/types' {
  /** 添加属性 accessCodes  */
  interface UserInfo {
    menus: RouteRecordRaw[]
    accessCodes: string[]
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
