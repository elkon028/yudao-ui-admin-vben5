import { requestClient } from '#/api/request'

export interface ReceivablePlanVO {
  id: number
  period: number
  receivableId: number
  price: number
  returnTime: Date
  remindDays: number
  returnType: number
  remindTime: Date
  customerId: number
  customerName?: string
  contractId?: number
  contractNo?: string
  ownerUserId: number
  ownerUserName?: string
  remark: string
  creator: string // 创建人
  creatorName?: string // 创建人名称
  createTime: Date // 创建时间
  updateTime: Date // 更新时间
  receivable?: {
    price: number
    returnTime: Date
  }
}

// 查询回款计划列表
export const getReceivablePlanPage = async (params: any) => {
  return await requestClient.get(`/crm/receivable-plan/page`, { params })
}

// 查询回款计划列表
export const getReceivablePlanPageByCustomer = async (params: any) => {
  return await requestClient.get(`/crm/receivable-plan/page-by-customer`, { params })
}

// 查询回款计划详情
export const getReceivablePlan = async (id: number) => {
  return await requestClient.get(`/crm/receivable-plan/get?id=${id}`)
}

// 查询回款计划下拉数据
export const getReceivablePlanSimpleList = async (customerId: number, contractId: number) => {
  return await requestClient.get(`/crm/receivable-plan/simple-list?customerId=${customerId}&contractId=${contractId}`)
}

// 新增回款计划
export const createReceivablePlan = async (data: ReceivablePlanVO) => {
  return await requestClient.post(`/crm/receivable-plan/create`, data)
}

// 修改回款计划
export const updateReceivablePlan = async (data: ReceivablePlanVO) => {
  return await requestClient.put(`/crm/receivable-plan/update`, data)
}

// 删除回款计划
export const deleteReceivablePlan = async (id: number) => {
  return await requestClient.delete(`/crm/receivable-plan/delete?id=${id}`)
}

// 导出回款计划 Excel
export const exportReceivablePlan = async (params: any) => {
  return await requestClient.download(`/crm/receivable-plan/export-excel`, { params })
}

// 获得待回款提醒数量
export const getReceivablePlanRemindCount = async () => {
  return await requestClient.get('/crm/receivable-plan/remind-count')
}
