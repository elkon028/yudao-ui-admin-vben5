import { requestClient } from '#/api/request'

export interface OperateLogVO extends PageParam {
  bizType: number
  bizId: number
}

// 获得操作日志
export const getOperateLogPage = async (params: OperateLogVO) => {
  return await requestClient.get(`/crm/operate-log/page`, { params })
}
