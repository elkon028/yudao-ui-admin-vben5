import { requestClient } from '#/api/request'

export interface Favorite {
  id?: number
  userId?: string // 用户编号
  spuId?: null | number // 商品 SPU 编号
}

// 获得 ProductFavorite 列表
export const getFavoritePage = (params: PageParam) => {
  return requestClient.get('/product/favorite/page', { params })
}
