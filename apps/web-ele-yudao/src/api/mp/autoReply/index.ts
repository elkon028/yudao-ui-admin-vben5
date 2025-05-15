import { requestClient } from '#/api/request'

// 创建公众号的自动回复
export const createAutoReply = (data) => {
  return requestClient.post({
    url: '/mp/auto-reply/create',
    data,
  })
}

// 更新公众号的自动回复
export const updateAutoReply = (data) => {
  return requestClient.put({
    url: '/mp/auto-reply/update',
    data,
  })
}

// 删除公众号的自动回复
export const deleteAutoReply = (id) => {
  return requestClient.delete({
    url: `/mp/auto-reply/delete?id=${id}`,
  })
}

// 获得公众号的自动回复
export const getAutoReply = (id) => {
  return requestClient.get({
    url: `/mp/auto-reply/get?id=${id}`,
  })
}

// 获得公众号的自动回复分页
export const getAutoReplyPage = (query) => {
  return requestClient.get({
    url: '/mp/auto-reply/page',
    params: query,
  })
}
