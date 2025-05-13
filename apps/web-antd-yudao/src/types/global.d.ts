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

  /** key/value 类型 */
  interface Recordable<T = any> {
    [key: string]: T
  }

  interface PageParam {
    pageSize?: number
    pageNo?: number
  }
}
