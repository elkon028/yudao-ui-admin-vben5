import { requestClient } from '#/api/request'

export interface DeliveryPickUpStoreVO {
  id: number
  name: string
  introduction: string
  phone: string
  areaId: number
  detailAddress: string
  logo: string
  openingTime: string
  closingTime: string
  latitude: number
  longitude: number
  status: number
  verifyUserIds: number[] // 绑定用户编号组数
}

// 查询自提门店列表
export const getDeliveryPickUpStorePage = async (params: any) => {
  return await requestClient.get({ url: '/trade/delivery/pick-up-store/page', params })
}

// 查询自提门店详情
export const getDeliveryPickUpStore = async (id: number) => {
  return await requestClient.get({ url: `/trade/delivery/pick-up-store/get?id=${id}` })
}

// 查询自提门店精简列表
export const getSimpleDeliveryPickUpStoreList = async (): Promise<DeliveryPickUpStoreVO[]> => {
  return await requestClient.get({ url: '/trade/delivery/pick-up-store/simple-list' })
}

// 新增自提门店
export const createDeliveryPickUpStore = async (data: DeliveryPickUpStoreVO) => {
  return await requestClient.post({ url: '/trade/delivery/pick-up-store/create', data })
}

// 修改自提门店
export const updateDeliveryPickUpStore = async (data: DeliveryPickUpStoreVO) => {
  return await requestClient.put({ url: '/trade/delivery/pick-up-store/update', data })
}

// 删除自提门店
export const deleteDeliveryPickUpStore = async (id: number) => {
  return await requestClient.delete({ url: `/trade/delivery/pick-up-store/delete?id=${id}` })
}

// 绑定自提店员
export const bindStoreStaffId = async (data: any) => {
  return await requestClient.post({ url: '/trade/delivery/pick-up-store/bind', data })
}
