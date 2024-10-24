import { requestClient } from '#/api/request'

const tasksApi = {
  list: async (params?: KeyValue) => {
    return requestClient.get('/v1/tasks', { params })
  },
}

export { tasksApi }
