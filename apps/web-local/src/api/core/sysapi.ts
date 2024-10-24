import { requestClient } from '#/api/request'

const sysApi = {
  list: async (params?: KeyValue) => {
    return requestClient.get('/v1/sys/apis', { params })
  },
}

export { sysApi }
