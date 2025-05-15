import { requestClient } from '#/api/request'

// 获得公众号素材分页
export const getFreePublishPage = (query) => {
  return requestClient.get({
    url: '/mp/free-publish/page',
    params: query,
  })
}

// 删除公众号素材
export const deleteFreePublish = (accountId, articleId) => {
  return requestClient.delete({
    url: `/mp/free-publish/delete?accountId=${accountId}&articleId=${articleId}`,
  })
}

// 发布公众号素材
export const submitFreePublish = (accountId, mediaId) => {
  return requestClient.post({
    url: `/mp/free-publish/submit?accountId=${accountId}&mediaId=${mediaId}`,
  })
}
