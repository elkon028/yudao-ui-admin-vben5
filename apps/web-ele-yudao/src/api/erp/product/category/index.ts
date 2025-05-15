import { requestClient } from '#/api/request'

// ERP 产品分类 VO
export interface ProductCategoryVO {
  id: number // 分类编号
  parentId: number // 父分类编号
  name: string // 分类名称
  code: string // 分类编码
  sort: number // 分类排序
  status: number // 开启状态
}

// ERP 产品分类 API
export const ProductCategoryApi = {
  // 查询产品分类列表
  getProductCategoryList: async () => {
    return await requestClient.get(`/erp/product-category/list`)
  },

  // 查询产品分类精简列表
  getProductCategorySimpleList: async () => {
    return await requestClient.get(`/erp/product-category/simple-list`)
  },

  // 查询产品分类详情
  getProductCategory: async (id: number) => {
    return await requestClient.get(`/erp/product-category/get?id=${id}`)
  },

  // 新增产品分类
  createProductCategory: async (data: ProductCategoryVO) => {
    return await requestClient.post(`/erp/product-category/create`, data)
  },

  // 修改产品分类
  updateProductCategory: async (data: ProductCategoryVO) => {
    return await requestClient.put(`/erp/product-category/update`, data)
  },

  // 删除产品分类
  deleteProductCategory: async (id: number) => {
    return await requestClient.delete(`/erp/product-category/delete?id=${id}`)
  },

  // 导出产品分类 Excel
  exportProductCategory: async (params: any) => {
    return await requestClient.download(`/erp/product-category/export-excel`, { params })
  },
}
