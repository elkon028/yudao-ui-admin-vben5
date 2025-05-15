import { requestClient } from '#/api/request'

// 获得公众号消息分页
export const getMessagePage = (query: PageParam) => {
  return requestClient.get({
    url: '/mp/message/page',
    params: query,
  })
}

// 给粉丝发送消息
export const sendMessage = (data) => {
  return requestClient.post({
    url: '/mp/message/send',
    data,
  })
}
