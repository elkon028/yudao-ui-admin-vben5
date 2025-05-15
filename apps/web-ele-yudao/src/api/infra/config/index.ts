import { requestClient } from '#/api/request'

export interface ConfigVO {
  id: number | undefined
  category: string
  name: string
  key: string
  value: string
  type: number
  visible: boolean
  remark: string
  createTime: Date
}

// 查询参数列表
export const getConfigPage = (params: PageParam) => {
  return requestClient.get('/infra/config/page', { params })
}

// 查询参数详情
export const getConfig = (id: number) => {
  return requestClient.get(`/infra/config/get?id=${id}`)
}

// 根据参数键名查询参数值
export const getConfigKey = (configKey: string) => {
  return requestClient.get(`/infra/config/get-value-by-key?key=${configKey}`)
}

// 新增参数
export const createConfig = (data: ConfigVO) => {
  return requestClient.post('/infra/config/create', data)
}

// 修改参数
export const updateConfig = (data: ConfigVO) => {
  return requestClient.put('/infra/config/update', data)
}

// 删除参数
export const deleteConfig = (id: number) => {
  return requestClient.delete(`/infra/config/delete?id=${id}`)
}

// 导出参数
export const exportConfig = (params: any) => {
  return requestClient.download('/infra/config/export', { params })
}
