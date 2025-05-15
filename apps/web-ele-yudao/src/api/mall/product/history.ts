import { requestClient } from '#/api/request'

/**
 * 获得商品浏览记录分页
 *
 * @param params 请求参数
 */
export const getBrowseHistoryPage = (params: any) => {
  return requestClient.get('/product/browse-history/page', { params })
}
