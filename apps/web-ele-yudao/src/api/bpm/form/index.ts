import { requestClient } from '#/api/request'

// id	表单编号	integer(int64)
// name	表单名称	string
// conf	表单的配置-JSON 字符串	string
// fields	表单项的数组-JSON 字符串的数组	array	string
// status	表单状态	integer(int32)
// remark	备注	string
// createTime	创建时间	string(date-time)

export namespace BpmForm {
  /** 参数配置信息 */
  export interface Form {
    id?: number
    name: string
    conf: string
    fields: string
    status: number
    remark: string
    createTime?: Date
  }
}

export const BpmFormApi = {
  /** 获得动态表单分页 */
  getFormPage(params: PageParam) {
    return requestClient.get<PageResult<BpmForm.Form[]>>('/bpm/form/page', { params })
  },
}
