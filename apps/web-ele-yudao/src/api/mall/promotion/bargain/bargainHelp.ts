import { requestClient } from '#/api/request'

export interface BargainHelpVO {
  id: number
  record: number
  userId: number
  reducePrice: number
  endTime: Date
}

// 查询砍价记录列表
export const getBargainHelpPage = async (params) => {
  return await requestClient.get({ url: `/promotion/bargain-help/page`, params })
}
