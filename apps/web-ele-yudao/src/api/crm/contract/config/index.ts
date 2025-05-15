import { requestClient } from '#/api/request'

export interface ContractConfigVO {
  notifyEnabled?: boolean
  notifyDays?: number
}

// 获取合同配置
export const getContractConfig = async () => {
  return await requestClient.get(`/crm/contract-config/get`)
}

// 更新合同配置
export const saveContractConfig = async (data: ContractConfigVO) => {
  return await requestClient.put(`/crm/contract-config/save`, data)
}
