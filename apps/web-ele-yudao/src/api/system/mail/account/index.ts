import { requestClient } from '#/api/request'

export namespace SystemMailAccount {
  /** 邮箱账号 */
  export interface MailAccount {
    id: number
    mail: string
    username: string
    password: string
    host: string
    port: number
    sslEnable: boolean
    starttlsEnable: boolean
    status: number
    createTime: Date
    remark: string
  }
}

export const SystemMailAccountApi = {
  /** 查询邮箱账号列表 */
  getMailAccountPage(params: PageParam) {
    return requestClient.get<PageResult<SystemMailAccount.MailAccount>>('/system/mail-account/page', { params })
  },

  /** 查询邮箱账号详情 */
  getMailAccount(id: number) {
    return requestClient.get<SystemMailAccount.MailAccount>(`/system/mail-account/get?id=${id}`)
  },

  /** 新增邮箱账号 */
  createMailAccount(data: SystemMailAccount.MailAccount) {
    return requestClient.post('/system/mail-account/create', data)
  },

  /** 修改邮箱账号 */
  updateMailAccount(data: SystemMailAccount.MailAccount) {
    return requestClient.put('/system/mail-account/update', data)
  },

  /** 删除邮箱账号 */
  deleteMailAccount(id: number) {
    return requestClient.delete(`/system/mail-account/delete?id=${id}`)
  },

  /** 获得邮箱账号精简列表 */
  getSimpleMailAccountList() {
    return requestClient.get<SystemMailAccount.MailAccount[]>('/system/mail-account/simple-list')
  },
}
