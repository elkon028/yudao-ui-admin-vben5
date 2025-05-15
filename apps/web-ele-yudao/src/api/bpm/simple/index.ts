import { requestClient } from '#/api/request'

export const updateBpmSimpleModel = async (data: any) => {
  return await requestClient.post('/bpm/model/simple/update', data)
}

export const getBpmSimpleModel = async (id: number) => {
  return await requestClient.get(`/bpm/model/simple/get?id=${id}`)
}
