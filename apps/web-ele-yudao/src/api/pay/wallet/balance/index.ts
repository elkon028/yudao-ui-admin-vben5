import { requestClient } from '#/api/request'

/** 用户钱包查询参数 */
export interface PayWalletUserReqVO {
  userId: number
}

/** 钱包 VO */
export interface WalletVO {
  id: number
  userId: number
  userType: number
  balance: number
  totalExpense: number
  totalRecharge: number
  freezePrice: number
}

/** 查询用户钱包详情 */
export const getWallet = async (params: PayWalletUserReqVO) => {
  return await requestClient.get<WalletVO>({ url: `/pay/wallet/get`, params })
}

/** 查询会员钱包列表 */
export const getWalletPage = async (params: any) => {
  return await requestClient.get({ url: `/pay/wallet/page`, params })
}

/** 修改会员钱包余额 */
export const updateWalletBalance = async (data: any) => {
  return await requestClient.put({ url: `/pay/wallet/update-balance`, data })
}
