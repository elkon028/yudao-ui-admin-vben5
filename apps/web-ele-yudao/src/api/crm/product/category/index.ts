import { requestClient } from '#/api/request'

// TODO @zange：挪到 product 下，建个 category 包，挪进去哈；
export interface ProductCategoryVO {
  id: number
  name: string
  parentId: number
}

// 查询产品分类详情
export const getProductCategory = async (id: number) => {
  return await requestClient.get(`/crm/product-category/get?id=${id}`)
}

// 新增产品分类
export const createProductCategory = async (data: ProductCategoryVO) => {
  return await requestClient.post(`/crm/product-category/create`, data)
}

// 修改产品分类
export const updateProductCategory = async (data: ProductCategoryVO) => {
  return await requestClient.put(`/crm/product-category/update`, data)
}

// 删除产品分类
export const deleteProductCategory = async (id: number) => {
  return await requestClient.delete(`/crm/product-category/delete?id=${id}`)
}

// 产品分类列表
export const getProductCategoryList = async (params: any) => {
  return await requestClient.get('/crm/product-category/list', { params })
}
