import { requestClient } from '#/api/request'

export interface BannerVO {
  id: number
  title: string
  picUrl: string
  status: number
  url: string
  position: number
  sort: number
  memo: string
}

// 查询Banner管理列表
export const getBannerPage = async (params: any) => {
  return await requestClient.get(`/promotion/banner/page`, { params })
}

// 查询Banner管理详情
export const getBanner = async (id: number) => {
  return await requestClient.get(`/promotion/banner/get?id=${id}`)
}

// 新增Banner管理
export const createBanner = async (data: BannerVO) => {
  return await requestClient.post(`/promotion/banner/create`, data)
}

// 修改Banner管理
export const updateBanner = async (data: BannerVO) => {
  return await requestClient.put(`/promotion/banner/update`, data)
}

// 删除Banner管理
export const deleteBanner = async (id: number) => {
  return await requestClient.delete(`/promotion/banner/delete?id=${id}`)
}
