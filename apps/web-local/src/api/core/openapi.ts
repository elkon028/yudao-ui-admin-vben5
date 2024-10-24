import { requestClient } from '#/api/request'

const openApi = {
  get: async () => {
    return requestClient.get('/v1/openapi')
  },
}

export { openApi }
