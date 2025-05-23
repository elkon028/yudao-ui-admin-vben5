import { requestClient } from '#/api/request'

export namespace SystemPost {
  /** 岗位信息 */
  export interface Post {
    id?: number
    name: string
    code: string
    sort: number
    status: number
    remark: string
    createTime?: Date
  }
}

export const SystemPostApi = {
  /** 查询岗位列表 */
  getPostPage(params: PageParam) {
    return requestClient.get<PageResult<SystemPost.Post>>('/system/post/page', {
      params,
    })
  },

  /** 获取岗位精简信息列表 */
  getSimplePostList() {
    return requestClient.get<SystemPost.Post[]>('/system/post/simple-list')
  },

  /** 查询岗位详情 */
  getPost(id: number) {
    return requestClient.get<SystemPost.Post>(`/system/post/get?id=${id}`)
  },

  /** 新增岗位 */
  createPost(data: SystemPost.Post) {
    return requestClient.post('/system/post/create', data)
  },

  /** 修改岗位 */
  updatePost(data: SystemPost.Post) {
    return requestClient.put('/system/post/update', data)
  },

  /** 删除岗位 */
  deletePost(id: number) {
    return requestClient.delete(`/system/post/delete?id=${id}`)
  },

  /** 导出岗位 */
  exportPost(params: any) {
    return requestClient.download('/system/post/export', {
      params,
    })
  },
}
