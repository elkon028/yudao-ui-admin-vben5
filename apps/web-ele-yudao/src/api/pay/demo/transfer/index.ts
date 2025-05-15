import { requestClient } from '#/api/request'

export interface DemoTransferVO {
  price: number
  type: number
  userName: string
  alipayLogonId: string
  openid: string
}

// 创建示例转账单
export function createDemoTransfer(data: DemoTransferVO) {
  return requestClient.post({
    url: '/pay/demo-transfer/create',
    data,
  })
}

// 获得示例订单分页
export function getDemoTransferPage(query: PageParam) {
  return requestClient.get({
    url: '/pay/demo-transfer/page',
    params: query,
  })
}
