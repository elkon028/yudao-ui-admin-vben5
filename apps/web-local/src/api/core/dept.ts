import { requestClient } from '#/api/request'

const deptApi = {
  list: async () => {
    return requestClient.get('/v1/sys/depts')
  },
  info: async (pk: number) => {
    return requestClient.get(`/v1/sys/depts/${pk}`)
  },
  create: async (data: KeyValue) => {
    return requestClient.post('/v1/sys/depts/create', data)
  },
  update: async (data: KeyValue) => {
    return requestClient.post('/v1/sys/depts/update', data)
  },
  delete: async (pk: number) => {
    return requestClient.post(`/v1/sys/depts/delete/${pk}`)
  },
  status: async (data: KeyValue) => {
    return requestClient.post('/v1/sys/depts/status', data)
  },
}

export { deptApi }
