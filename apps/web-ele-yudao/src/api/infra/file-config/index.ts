import { requestClient } from '#/api/request'

export namespace InfraFileConfig {
  /** 文件客户端配置 */
  export interface FileClientConfig {
    basePath: string
    host?: string
    port?: number
    username?: string
    password?: string
    mode?: string
    endpoint?: string
    bucket?: string
    accessKey?: string
    accessSecret?: string
    pathStyle?: boolean
    domain: string
  }

  /** 文件配置信息 */
  export interface FileConfig {
    id?: number
    name: string
    storage?: number
    master: boolean
    visible: boolean
    config: FileClientConfig
    remark: string
    createTime?: Date
  }
}

export const InfraFileConfigApi = {
  /** 查询文件配置列表 */
  getFileConfigPage(params: PageParam) {
    return requestClient.get<PageResult<InfraFileConfig.FileConfig>>('/infra/file-config/page', {
      params,
    })
  },

  /** 查询文件配置详情 */
  getFileConfig(id: number) {
    return requestClient.get<InfraFileConfig.FileConfig>(`/infra/file-config/get?id=${id}`)
  },

  /** 更新文件配置为主配置 */
  updateFileConfigMaster(id: number) {
    return requestClient.put(`/infra/file-config/update-master?id=${id}`)
  },

  /** 新增文件配置 */
  createFileConfig(data: InfraFileConfig.FileConfig) {
    return requestClient.post('/infra/file-config/create', data)
  },

  /** 修改文件配置 */
  updateFileConfig(data: InfraFileConfig.FileConfig) {
    return requestClient.put('/infra/file-config/update', data)
  },

  /** 删除文件配置 */
  deleteFileConfig(id: number) {
    return requestClient.delete(`/infra/file-config/delete?id=${id}`)
  },

  /** 测试文件配置 */
  testFileConfig(id: number) {
    return requestClient.get(`/infra/file-config/test?id=${id}`)
  },
}
