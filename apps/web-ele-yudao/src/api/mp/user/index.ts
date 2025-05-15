import { requestClient } from '#/api/request'

// 更新公众号粉丝
export const updateUser = (data) => {
  return requestClient.put({
    url: '/mp/user/update',
    data,
  })
}

// 获得公众号粉丝
export const getUser = (id) => {
  return requestClient.get({
    url: `/mp/user/get?id=${id}`,
  })
}

// 获得公众号粉丝分页
export const getUserPage = (query) => {
  return requestClient.get({
    url: '/mp/user/page',
    params: query,
  })
}

// 同步公众号粉丝
export const syncUser = (accountId) => {
  return requestClient.post({
    url: `/mp/user/sync?accountId=${accountId}`,
  })
}
