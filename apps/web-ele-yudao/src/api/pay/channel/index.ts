import { requestClient } from '#/api/request'

export interface ChannelVO {
  id: number
  code: string
  config: string
  status: number
  remark: string
  feeRate: number
  appId: number
  createTime: Date
}

// 查询列表支付渠道
export const getChannelPage = (params: PageParam) => {
  return requestClient.get({ url: '/pay/channel/page', params })
}

// 查询详情支付渠道
export const getChannel = (appId: string, code: string) => {
  const params = {
    appId,
    code,
  }
  return requestClient.get({ url: '/pay/channel/get', params })
}

// 新增支付渠道
export const createChannel = (data: ChannelVO) => {
  return requestClient.post({ url: '/pay/channel/create', data })
}

// 修改支付渠道
export const updateChannel = (data: ChannelVO) => {
  return requestClient.put({ url: '/pay/channel/update', data })
}

// 删除支付渠道
export const deleteChannel = (id: number) => {
  return requestClient.delete({ url: `/pay/channel/delete?id=${id}` })
}

// 导出支付渠道
export const exportChannel = (params) => {
  return requestClient.download({ url: '/pay/channel/export-excel', params })
}
