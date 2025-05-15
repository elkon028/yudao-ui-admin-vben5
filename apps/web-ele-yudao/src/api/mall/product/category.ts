import { requestClient } from '#/api/request'

/**
 * 产品分类
 */
export interface CategoryVO {
  /**
   * 分类编号
   */
  id?: number
  /**
   * 父分类编号
   */
  parentId?: number
  /**
   * 分类名称
   */
  name: string
  /**
   * 移动端分类图
   */
  picUrl: string
  /**
   * 分类排序
   */
  sort: number
  /**
   * 开启状态
   */
  status: number
}

// 创建商品分类
export const createCategory = (data: CategoryVO) => {
  return requestClient.post('/product/category/create', data)
}

// 更新商品分类
export const updateCategory = (data: CategoryVO) => {
  return requestClient.put('/product/category/update', data)
}

// 删除商品分类
export const deleteCategory = (id: number) => {
  return requestClient.delete(`/product/category/delete?id=${id}`)
}

// 获得商品分类
export const getCategory = (id: number) => {
  return requestClient.get(`/product/category/get?id=${id}`)
}

// 获得商品分类列表
export const getCategoryList = (params: any) => {
  return requestClient.get('/product/category/list', { params })
}
