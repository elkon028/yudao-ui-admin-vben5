import { requestClient } from '#/api/request'

export namespace SystemArea {
  /** 地区信息 */
  export interface Area {
    id?: number
    name: string
    code: string
    parentId?: number
    sort?: number
    status?: number
    createTime?: Date
  }
}

export const SystemAreaApi = {
  /** 获得地区树 */
  getAreaTree() {
    return requestClient.get<SystemArea.Area[]>('/system/area/tree')
  },

  /** 获得 IP 对应的地区名 */
  getAreaByIp(ip: string) {
    return requestClient.get<string>(`/system/area/get-by-ip?ip=${ip}`)
  },
}
