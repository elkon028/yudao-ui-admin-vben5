import { requestClient } from '#/api/request'

export namespace InfraDataSourceConfig {
  /** 数据源配置信息 */
  export interface DataSourceConfig {
    id?: number
    name: string
    url: string
    username: string
    password: string
    createTime?: Date
  }
}

export const InfraDataSourceConfigApi = {
  /** 查询数据源配置列表 */
  getDataSourceConfigList() {
    return requestClient.get<InfraDataSourceConfig.DataSourceConfig[]>('/infra/data-source-config/list')
  },

  /** 查询数据源配置详情 */
  getDataSourceConfig(id: number) {
    return requestClient.get<InfraDataSourceConfig.DataSourceConfig>(`/infra/data-source-config/get?id=${id}`)
  },

  /** 新增数据源配置 */
  createDataSourceConfig(data: InfraDataSourceConfig.DataSourceConfig) {
    return requestClient.post('/infra/data-source-config/create', data)
  },

  /** 修改数据源配置 */
  updateDataSourceConfig(data: InfraDataSourceConfig.DataSourceConfig) {
    return requestClient.put('/infra/data-source-config/update', data)
  },

  /** 删除数据源配置 */
  deleteDataSourceConfig(id: number) {
    return requestClient.delete(`/infra/data-source-config/delete?id=${id}`)
  },
}
