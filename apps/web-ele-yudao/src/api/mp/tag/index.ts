import { requestClient } from '#/api/request'

export interface TagVO {
  id?: number
  name: string
  accountId: number
  createTime: Date
}

// 创建公众号标签
export const createTag = (data: TagVO) => {
  return requestClient.post({
    url: '/mp/tag/create',
    data,
  })
}

// 更新公众号标签
export const updateTag = (data: TagVO) => {
  return requestClient.put({
    url: '/mp/tag/update',
    data,
  })
}

// 删除公众号标签
export const deleteTag = (id: number) => {
  return requestClient.delete({
    url: `/mp/tag/delete?id=${id}`,
  })
}

// 获得公众号标签
export const getTag = (id: number) => {
  return requestClient.get({
    url: `/mp/tag/get?id=${id}`,
  })
}

// 获得公众号标签分页
export const getTagPage = (query: PageParam) => {
  return requestClient.get({
    url: '/mp/tag/page',
    params: query,
  })
}

// 获取公众号标签精简信息列表
export const getSimpleTagList = () => {
  return requestClient.get({
    url: '/mp/tag/list-all-simple',
  })
}

// 同步公众号标签
export const syncTag = (accountId: number) => {
  return requestClient.post({
    url: `/mp/tag/sync?accountId=${accountId}`,
  })
}
