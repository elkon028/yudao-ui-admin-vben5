import { requestClient } from '#/api/request'

const websshApi = {
  connect: async (data: KeyValue) => {
    const formData = new FormData()

    Object.entries(data).forEach(([key, value]) => {
      formData.append(key, value)
    })

    return requestClient.post('/', formData, {
      baseURL: 'http://192.168.2.3:8001',
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
  },
}

export { websshApi }
