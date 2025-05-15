import { requestClient } from '#/api/request'

export interface AddressVO {
  id: number
  name: string
  mobile: string
  areaId: number
  detailAddress: string
  defaultStatus: boolean
}

// 查询用户收件地址列表
export const getAddressList = async (params) => {
  return await requestClient.get({ url: `/member/address/list`, params })
}
