import { requestClient } from '#/api/request'

export namespace SystemTenant {
  /** 租户信息 */
  export interface Tenant {
    id?: number
    name: string
    packageId: number
    contactName: string
    contactMobile: string
    accountCount: number
    expireTime: Date
    website: string
    status: number
  }
}

export const SystemTenantApi = {
  /** 租户列表 */
  getTenantPage(params: PageParam) {
    return requestClient.get<PageResult<SystemTenant.Tenant>>('/system/tenant/page', { params })
  },

  /** 获取租户精简信息列表 */
  getSimpleTenantList() {
    return requestClient.get<SystemTenant.Tenant[]>('/system/tenant/simple-list')
  },

  /** 查询租户详情 */
  getTenant(id: number) {
    return requestClient.get<SystemTenant.Tenant>(`/system/tenant/get?id=${id}`)
  },

  /** 获取租户精简信息列表 */
  getTenantList() {
    return requestClient.get<SystemTenant.Tenant[]>('/system/tenant/simple-list')
  },

  /** 新增租户 */
  createTenant(data: SystemTenant.Tenant) {
    return requestClient.post('/system/tenant/create', data)
  },

  /** 修改租户 */
  updateTenant(data: SystemTenant.Tenant) {
    return requestClient.put('/system/tenant/update', data)
  },

  /** 删除租户 */
  deleteTenant(id: number) {
    return requestClient.delete(`/system/tenant/delete?id=${id}`)
  },

  /** 导出租户 */
  exportTenant(params: any) {
    return requestClient.download('/system/tenant/export-excel', { params })
  },
}
