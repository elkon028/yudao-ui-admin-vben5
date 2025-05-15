import { requestClient } from '#/api/request'

export interface PostVO {
  id?: number
  name: string
  code: string
  sort: number
  status: number
  remark: string
  createTime?: Date
}

// 查询岗位列表
export const getPostPage = async (params: PageParam) => {
  return await requestClient.get('/system/post/page', { params })
}

// 获取岗位精简信息列表
export const getSimplePostList = async (): Promise<PostVO[]> => {
  return await requestClient.get('/system/post/simple-list')
}

// 查询岗位详情
export const getPost = async (id: number) => {
  return await requestClient.get(`/system/post/get?id=${id}`)
}

// 新增岗位
export const createPost = async (data: PostVO) => {
  return await requestClient.post('/system/post/create', data)
}

// 修改岗位
export const updatePost = async (data: PostVO) => {
  return await requestClient.put('/system/post/update', data)
}

// 删除岗位
export const deletePost = async (id: number) => {
  return await requestClient.delete(`/system/post/delete?id=${id}`)
}

// 导出岗位
export const exportPost = async (params: any) => {
  return await requestClient.download('/system/post/export', { params })
}
