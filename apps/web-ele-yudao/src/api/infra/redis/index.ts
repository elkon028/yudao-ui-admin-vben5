import { requestClient } from '#/api/request'

/**
 * 获取redis 监控信息
 */
export const getCache = () => {
  return requestClient.get('/infra/redis/get-monitor-info')
}
