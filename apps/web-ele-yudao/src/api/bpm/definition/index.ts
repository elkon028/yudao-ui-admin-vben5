import { requestClient } from '#/api/request'

export const getProcessDefinition = async (id?: string, key?: string) => {
  return await requestClient.get('/bpm/process-definition/get', { params: { id, key } })
}

export const getProcessDefinitionPage = async (params: Recordable) => {
  return await requestClient.get('/bpm/process-definition/page', { params })
}

export const getProcessDefinitionList = async (params: Recordable) => {
  return await requestClient.get('/bpm/process-definition/list', { params })
}
