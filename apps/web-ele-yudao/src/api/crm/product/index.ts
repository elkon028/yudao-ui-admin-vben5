import { requestClient } from '#/api/request'

export interface ProductVO {
  id: number
  name: string
  no: string
  unit: number
  price: number
  status: number
  categoryId: number
  categoryName?: string
  description: string
  ownerUserId: number
}

// 查询产品列表
export const getProductPage = async (params: any) => {
  return await requestClient.get(`/crm/product/page`, { params })
}

// 获得产品精简列表
export const getProductSimpleList = async () => {
  return await requestClient.get(`/crm/product/simple-list`)
}

// 查询产品详情
export const getProduct = async (id: number) => {
  return await requestClient.get(`/crm/product/get?id=${id}`)
}

// 新增产品
export const createProduct = async (data: ProductVO) => {
  return await requestClient.post(`/crm/product/create`, data)
}

// 修改产品
export const updateProduct = async (data: ProductVO) => {
  return await requestClient.put(`/crm/product/update`, data)
}

// 删除产品
export const deleteProduct = async (id: number) => {
  return await requestClient.delete(`/crm/product/delete?id=${id}`)
}

// 导出产品 Excel
export const exportProduct = async (params: any) => {
  return await requestClient.download(`/crm/product/export-excel`, { params })
}
