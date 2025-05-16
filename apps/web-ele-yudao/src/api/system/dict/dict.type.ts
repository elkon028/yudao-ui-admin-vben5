import { requestClient } from '#/api/request'

export type DictTypeVO = {
  id: number | undefined
  name: string
  type: string
  status: number
  remark: string
  createTime: Date
}

// 查询字典（精简)列表
export const getSimpleDictTypeList = () => {
  return requestClient.get('/system/dict-type/list-all-simple')
}

// 查询字典列表
export const getDictTypePage = (params: PageParam) => {
  return requestClient.get('/system/dict-type/page', { params })
}

// 查询字典详情
export const getDictType = (id: number) => {
  return requestClient.get(`/system/dict-type/get?id=${id}`)
}

// 新增字典
export const createDictType = (data: DictTypeVO) => {
  return requestClient.post('/system/dict-type/create', data)
}

// 修改字典
export const updateDictType = (data: DictTypeVO) => {
  return requestClient.put('/system/dict-type/update', data)
}

// 删除字典
export const deleteDictType = (id: number) => {
  return requestClient.delete(`/system/dict-type/delete?id=${id}`)
}

// 导出字典类型
export const exportDictType = (params: Recordable) => {
  return requestClient.download('/system/dict-type/export', { params })
}
