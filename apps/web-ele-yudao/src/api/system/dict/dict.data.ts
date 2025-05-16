import { requestClient } from '#/api/request'

export type DictDataVO = {
  id: number | undefined
  sort: number | undefined
  label: string
  value: boolean | number | string
  dictType: string
  status: number
  colorType: string
  cssClass: string
  remark: string
  createTime: Date
}

// 查询字典数据（精简)列表
export const getSimpleDictDataList = () => {
  return requestClient.get('/system/dict-data/simple-list')
}

// 查询字典数据列表
export const getDictDataPage = (params: PageParam) => {
  return requestClient.get('/system/dict-data/page', { params })
}

// 查询字典数据详情
export const getDictData = (id: number) => {
  return requestClient.get(`/system/dict-data/get?id=${id}`)
}

// 新增字典数据
export const createDictData = (data: DictDataVO) => {
  return requestClient.post('/system/dict-data/create', data)
}

// 修改字典数据
export const updateDictData = (data: DictDataVO) => {
  return requestClient.put('/system/dict-data/update', data)
}

// 删除字典数据
export const deleteDictData = (id: number) => {
  return requestClient.delete(`/system/dict-data/delete?id=${id}`)
}

// 导出字典类型数据
export const exportDictData = (params: Recordable) => {
  return requestClient.download('/system/dict-data/export', { params })
}
