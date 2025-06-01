import { requestClient } from '#/api/request'

export namespace SystemDictData {
  /** 字典数据 */
  export type DictData = {
    colorType: '' | 'danger' | 'default' | 'info' | 'primary' | 'success' | 'warning'
    createTime: Date
    cssClass: string
    dictType: string
    id?: number
    label: string
    remark: string
    sort?: number
    status: number
    value: boolean | number | string
  }
}

export const SystemDictDataApi = {
  // 查询字典数据（精简)列表
  getSimpleDictDataList() {
    return requestClient.get('/system/dict-data/simple-list')
  },

  // 查询字典数据列表
  getDictDataPage(params: Recordable) {
    return requestClient.get('/system/dict-data/page', { params })
  },

  // 查询字典数据详情
  getDictData(id: number) {
    return requestClient.get(`/system/dict-data/get?id=${id}`)
  },

  // 新增字典数据
  createDictData(data: SystemDictData.DictData) {
    return requestClient.post('/system/dict-data/create', data)
  },

  // 修改字典数据
  updateDictData(data: SystemDictData.DictData) {
    return requestClient.put('/system/dict-data/update', data)
  },

  // 删除字典数据
  deleteDictData(id: number) {
    return requestClient.delete(`/system/dict-data/delete?id=${id}`)
  },

  // 导出字典类型数据
  exportDictData(params: any) {
    return requestClient.download('/system/dict-data/export', { params })
  },
}
