import { requestClient } from '#/api/request'

// 优惠规则
export interface RewardRule {
  limit?: number
  discountPrice?: number
  freeDelivery?: boolean
  point: number
  giveCouponTemplateCounts?: {
    [key: number]: number
  }
}

export interface RewardActivityVO {
  id?: number
  name?: string
  startTime?: Date
  endTime?: Date
  startAndEndTime?: Date[] // 只前端使用
  remark?: string
  conditionType?: number
  productScope?: number
  rules: RewardRule[]
  // 如下仅用于表单，不提交
  productScopeValues?: number[] // 商品范围：值为品类编号列表、商品编号列表
  productCategoryIds?: number[]
  productSpuIds?: number[]
}

// 新增满减送活动
export const createRewardActivity = async (data: RewardActivityVO) => {
  return await requestClient.post('/promotion/reward-activity/create', data)
}

// 更新满减送活动
export const updateRewardActivity = async (data: RewardActivityVO) => {
  return await requestClient.put('/promotion/reward-activity/update', data)
}

// 查询满减送活动列表
export const getRewardActivityPage = async (params: any) => {
  return await requestClient.get('/promotion/reward-activity/page', { params })
}

// 查询满减送活动详情
export const getReward = async (id: number) => {
  return await requestClient.get(`/promotion/reward-activity/get?id=${id}`)
}

// 删除满减送活动
export const deleteRewardActivity = async (id: number) => {
  return await requestClient.delete(`/promotion/reward-activity/delete?id=${id}`)
}

// 关闭满减送活动
export const closeRewardActivity = async (id: number) => {
  return await requestClient.put(`/promotion/reward-activity/close?id=${id}`)
}
