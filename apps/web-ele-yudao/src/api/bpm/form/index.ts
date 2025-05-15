import { requestClient } from '#/api/request'

export type FormVO = {
  id: number
  name: string
  conf: string
  fields: string[]
  status: number
  remark: string
  createTime: string
}

// 创建工作流的表单定义
export const createForm = async (data: FormVO) => {
  return await requestClient.post('/bpm/form/create', data)
}

// 更新工作流的表单定义
export const updateForm = async (data: FormVO) => {
  return await requestClient.put('/bpm/form/update', data)
}

// 删除工作流的表单定义
export const deleteForm = async (id: number) => {
  return await requestClient.delete('/bpm/form/delete', { params: { id } })
}

// 获得工作流的表单定义
export const getForm = async (id: number) => {
  return await requestClient.get('/bpm/form/get', { params: { id } })
}

// 获得工作流的表单定义分页
export const getFormPage = async (params: Recordable) => {
  return await requestClient.get('/bpm/form/page', { params })
}

// 获得工作流的表单定义列表
export const getFormList = async () => {
  return await requestClient.get('/bpm/form/list')
}

// 获得动态表单的精简列表
export const getFormSimpleList = async () => {
  return await requestClient.get('/bpm/form/simple-list')
}
