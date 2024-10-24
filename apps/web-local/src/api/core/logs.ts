import { requestClient } from '#/api/request'

const logsApi = {
  login: async (data?: KeyValue) => {
    return requestClient.post('/v1/sys/logs/login', data)
  },
  opera: async (data?: KeyValue) => {
    return requestClient.post('/v1/sys/logs/opera', data)
  },
  operaClean: async () => {
    return requestClient.post('/v1/sys/logs/opera-clean')
  },
}

export { logsApi }
