import { requestClient } from '#/api/request'

export interface DataSourceConfigVO {
  id: number | undefined
  name: string
  url: string
  username: string
  password: string
  createTime?: Date
}

// 新增数据源配置
export const createDataSourceConfig = (data: DataSourceConfigVO) => {
  return requestClient.post('/infra/data-source-config/create', data)
}

// 修改数据源配置
export const updateDataSourceConfig = (data: DataSourceConfigVO) => {
  return requestClient.put('/infra/data-source-config/update', data)
}

// 删除数据源配置
export const deleteDataSourceConfig = (id: number) => {
  return requestClient.delete(`/infra/data-source-config/delete?id=${id}`)
}

// 查询数据源配置详情
export const getDataSourceConfig = (id: number) => {
  return requestClient.get(`/infra/data-source-config/get?id=${id}`)
}

// 查询数据源配置列表
export const getDataSourceConfigList = () => {
  return requestClient.get('/infra/data-source-config/list')
}
