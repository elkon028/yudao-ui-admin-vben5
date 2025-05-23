import { requestClient } from '#/api/request'

export namespace SystemTenantPackage {
  /** 租户套餐信息 */
  export interface TenantPackage {
    id: number
    name: string
    status: number
    remark: string
    creator: string
    updater: string
    updateTime: string
    menuIds: number[]
    createTime: Date
  }
}

export const SystemTenantPackageApi = {
  /** 租户套餐列表 */
  getTenantPackagePage(params: PageParam) {
    return requestClient.get<PageResult<SystemTenantPackage.TenantPackage>>('/system/tenant-package/page', {
      params,
    })
  },

  /** 查询租户套餐详情 */
  getTenantPackage(id: number) {
    return requestClient.get(`/system/tenant-package/get?id=${id}`)
  },

  /** 新增租户套餐 */
  createTenantPackage(data: SystemTenantPackage.TenantPackage) {
    return requestClient.post('/system/tenant-package/create', data)
  },

  /** 修改租户套餐 */
  updateTenantPackage(data: SystemTenantPackage.TenantPackage) {
    return requestClient.put('/system/tenant-package/update', data)
  },

  /** 删除租户套餐 */
  deleteTenantPackage(id: number) {
    return requestClient.delete(`/system/tenant-package/delete?id=${id}`)
  },

  /** 获取租户套餐精简信息列表 */
  getTenantPackageList() {
    return requestClient.get<SystemTenantPackage.TenantPackage[]>('/system/tenant-package/get-simple-list')
  },
}
