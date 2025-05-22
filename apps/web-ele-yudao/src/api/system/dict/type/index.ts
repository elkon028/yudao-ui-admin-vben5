import { requestClient } from '#/api/request'

export namespace SystemDictType {
  /** 字典类型 */
  export type DictType = {
    createTime: Date
    id?: number
    name: string
    remark: string
    status: number
    type: string
  }
}

export const SystemDictTypeApi = {
  // 查询字典（精简)列表
  getSimpleDictTypeList() {
    return requestClient.get('/system/dict-type/list-all-simple')
  },

  // 查询字典列表
  getDictTypePage(params: any) {
    return requestClient.get('/system/dict-type/page', { params })
  },

  // 查询字典详情
  getDictType(id: number) {
    return requestClient.get(`/system/dict-type/get?id=${id}`)
  },

  // 新增字典
  createDictType(data: SystemDictType.DictType) {
    return requestClient.post('/system/dict-type/create', data)
  },

  // 修改字典
  updateDictType(data: SystemDictType.DictType) {
    return requestClient.put('/system/dict-type/update', data)
  },

  // 删除字典
  deleteDictType(id: number) {
    return requestClient.delete(`/system/dict-type/delete?id=${id}`)
  },

  // 导出字典类型
  exportDictType(params: any) {
    return requestClient.download('/system/dict-type/export', { params })
  },
}
