import type { Sku, Spu } from '#/api/mall/product/spu'

import { requestClient } from '#/api/request'

// 秒杀活动所需属性
export interface SeckillProductVO {
  skuId: number
  spuId: number
  seckillPrice: number
  stock: number
}

export interface SeckillActivityVO {
  id?: number
  spuId?: number
  name?: string
  status?: number
  remark?: string
  startTime?: Date
  endTime?: Date
  sort?: number
  configIds?: string
  orderCount?: number
  userCount?: number
  totalPrice?: number
  totalLimitCount?: number
  singleLimitCount?: number
  stock?: number
  totalStock?: number
  seckillPrice?: number
  products?: SeckillProductVO[]
}

// 扩展 Sku 配置
export type SkuExtension = Sku & {
  productConfig: SeckillProductVO
}

export interface SpuExtension extends Spu {
  skus: SkuExtension[] // 重写类型
}

// 查询秒杀活动列表
export const getSeckillActivityPage = async (params: any) => {
  return await requestClient.get('/promotion/seckill-activity/page', { params })
}

// 查询秒杀活动列表，基于活动编号数组
export const getSeckillActivityListByIds = (ids: number[]) => {
  return requestClient.get('/promotion/seckill-activity/list-by-ids', { params: ids })
}

// 查询秒杀活动详情
export const getSeckillActivity = async (id: number) => {
  return await requestClient.get(`/promotion/seckill-activity/get?id=${id}`)
}

// 新增秒杀活动
export const createSeckillActivity = async (data: SeckillActivityVO) => {
  return await requestClient.post('/promotion/seckill-activity/create', data)
}

// 修改秒杀活动
export const updateSeckillActivity = async (data: SeckillActivityVO) => {
  return await requestClient.put('/promotion/seckill-activity/update', data)
}

// 关闭秒杀活动
export const closeSeckillActivity = async (id: number) => {
  return await requestClient.put(`/promotion/seckill-activity/close?id=${id}`)
}

// 删除秒杀活动
export const deleteSeckillActivity = async (id: number) => {
  return await requestClient.delete(`/promotion/seckill-activity/delete?id=${id}`)
}
