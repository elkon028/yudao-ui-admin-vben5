import { requestClient } from '#/api/request'

const roleApi = {
  apiRoutes: async () => {
    return requestClient.get('/routes')
  },
  create: async (data: KeyValue) => {
    return requestClient.post('/v1/sys/roles/create', data)
  },
  delete: async (pk: number) => {
    return requestClient.post(`/v1/sys/roles/delete/${pk}`)
  },
  info: async (pk: number) => {
    return requestClient.get(`/v1/sys/roles/${pk}`)
  },
  update: async (data: KeyValue) => {
    return requestClient.post('/v1/sys/roles/update', data)
  },
  updatePermission: async (data: KeyValue) => {
    return requestClient.post('/v1/sys/roles/update-permission', data)
  },
  list: async (params?: KeyValue) => {
    return requestClient.get('/v1/sys/roles', { params })
  },
}

export { roleApi }
