import { requestClient } from '#/api/request'

const monitorApi = {
  async redis() {
    return requestClient.get('/v1/sys/monitors/redis')
  },
  async server() {
    return requestClient.get('/v1/sys/monitors/server')
  },
}

export { monitorApi }
