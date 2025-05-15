import { requestClient } from '#/api/request'

// ERP 产品单位 VO
export interface ProductUnitVO {
  id: number // 单位编号
  name: string // 单位名字
  status: number // 单位状态
}

// ERP 产品单位 API
export const ProductUnitApi = {
  // 查询产品单位分页
  getProductUnitPage: async (params: any) => {
    return await requestClient.get(`/erp/product-unit/page`, { params })
  },

  // 查询产品单位精简列表
  getProductUnitSimpleList: async () => {
    return await requestClient.get(`/erp/product-unit/simple-list`)
  },

  // 查询产品单位详情
  getProductUnit: async (id: number) => {
    return await requestClient.get(`/erp/product-unit/get?id=${id}`)
  },

  // 新增产品单位
  createProductUnit: async (data: ProductUnitVO) => {
    return await requestClient.post(`/erp/product-unit/create`, data)
  },

  // 修改产品单位
  updateProductUnit: async (data: ProductUnitVO) => {
    return await requestClient.put(`/erp/product-unit/update`, data)
  },

  // 删除产品单位
  deleteProductUnit: async (id: number) => {
    return await requestClient.delete(`/erp/product-unit/delete?id=${id}`)
  },

  // 导出产品单位 Excel
  exportProductUnit: async (params: any) => {
    return await requestClient.download(`/erp/product-unit/export-excel`, { params })
  },
}
