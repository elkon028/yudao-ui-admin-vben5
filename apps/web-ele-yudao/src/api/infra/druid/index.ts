import { baseRequestClient } from '#/api/request'

export namespace InfraDruid {}

export const InfraDruidApi = {
  /** 获取 Druid 统计信息 */
  getBasicInfo() {
    return baseRequestClient.get('/druid/basic.json', {
      baseURL: import.meta.env.VITE_BASE_URL,
    })
  },
  /** 获取 Druid 数据源信息 */
  getDataSourceInfo() {
    return baseRequestClient.get('/druid/datasource.json', {
      baseURL: import.meta.env.VITE_BASE_URL,
    })
  },
  /** 获取 Druid SQL监控信息 */
  getSQLMonitorInfo() {
    return baseRequestClient.get('/druid/sql.json', {
      baseURL: import.meta.env.VITE_BASE_URL,
    })
  },
  /** 获取 Druid Web 应用信息 */
  getWebAppInfo() {
    return baseRequestClient.get('/druid/webapp.json', {
      baseURL: import.meta.env.VITE_BASE_URL,
    })
  },
  /** 获取 Druid Web URI信息 */
  getWebUriInfo() {
    return baseRequestClient.get('/druid/weburi.json', {
      baseURL: import.meta.env.VITE_BASE_URL,
    })
  },
}
