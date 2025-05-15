import { requestClient } from '#/api/request'

export type ProcessDefinitionVO = {
  id: string
  version: number
  deploymentTIme: string
  suspensionState: number
  formType?: number
}

export type ModelVO = {
  id: number
  formName: string
  key: string
  name: string
  description: string
  category: string
  formType: number
  formId: number
  formCustomCreatePath: string
  formCustomViewPath: string
  processDefinition: ProcessDefinitionVO
  status: number
  remark: string
  createTime: string
  bpmnXml: string
}

export const getModelList = async (name: string | undefined) => {
  return await requestClient.get('/bpm/model/list', { params: { name } })
}

export const getModel = async (id: string) => {
  return await requestClient.get(`/bpm/model/get?id=${id}`)
}

export const updateModel = async (data: ModelVO) => {
  return await requestClient.put('/bpm/model/update', data)
}

// 批量修改流程分类的排序
export const updateModelSortBatch = async (ids: number[]) => {
  return await requestClient.put(`/bpm/model/update-sort-batch`, { params: { ids: ids.join(',') } })
}

export const updateModelBpmn = async (data: ModelVO) => {
  return await requestClient.put('/bpm/model/update-bpmn', data)
}

// 任务状态修改
export const updateModelState = async (id: number, state: number) => {
  return await requestClient.put('/bpm/model/update-state', { id, state })
}

export const createModel = async (data: ModelVO) => {
  return await requestClient.post('/bpm/model/create', data)
}

export const deleteModel = async (id: number) => {
  return await requestClient.delete(`/bpm/model/delete?id=${id}`)
}

export const deployModel = async (id: number) => {
  return await requestClient.post(`/bpm/model/deploy?id=${id}`)
}

export const cleanModel = async (id: number) => {
  return await requestClient.delete(`/bpm/model/clean?id=${id}`)
}
