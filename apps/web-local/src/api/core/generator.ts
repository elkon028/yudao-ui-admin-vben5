import type { KeyValue } from '#/types/global'

import { requestClient } from '#/api/request'

const generatorApi = {
  business: async (params?: KeyValue) => {
    return requestClient.get('/v1/gen/businesses/all', { params })
  },
}

export { generatorApi }
