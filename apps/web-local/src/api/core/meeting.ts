import { requestClient } from '#/api/request'

const meetingApi = {
  enter: async (params?: KeyValue) => {
    return requestClient.get('/v1/sys/depts', { params })
  },
}

export { meetingApi }
