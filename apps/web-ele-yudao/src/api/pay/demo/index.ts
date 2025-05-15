import { requestClient } from '#/api/request'

export interface DemoOrderVO {
  spuId: number
  createTime: Date
}

// 创建示例订单
export function createDemoOrder(data: DemoOrderVO) {
  return requestClient.post({
    url: '/pay/demo-order/create',
    data,
  })
}

// 获得示例订单
export function getDemoOrder(id: number) {
  return requestClient.get({
    url: `/pay/demo-order/get?id=${id}`,
  })
}

// 获得示例订单分页
export function getDemoOrderPage(query: PageParam) {
  return requestClient.get({
    url: '/pay/demo-order/page',
    params: query,
  })
}

// 退款示例订单
export function refundDemoOrder(id) {
  return requestClient.put({
    url: `/pay/demo-order/refund?id=${id}`,
  })
}
