import { requestClient } from '#/api/request'

export interface SignInConfigVO {
  id?: number
  day?: number
  point?: number
  experience?: number
  status?: number
}

// 查询积分签到规则列表
export const getSignInConfigList = async () => {
  return await requestClient.get({ url: `/member/sign-in/config/list` })
}

// 查询积分签到规则详情
export const getSignInConfig = async (id: number) => {
  return await requestClient.get({ url: `/member/sign-in/config/get?id=${id}` })
}

// 新增积分签到规则
export const createSignInConfig = async (data: SignInConfigVO) => {
  return await requestClient.post({ url: `/member/sign-in/config/create`, data })
}

// 修改积分签到规则
export const updateSignInConfig = async (data: SignInConfigVO) => {
  return await requestClient.put({ url: `/member/sign-in/config/update`, data })
}

// 删除积分签到规则
export const deleteSignInConfig = async (id: number) => {
  return await requestClient.delete({ url: `/member/sign-in/config/delete?id=${id}` })
}
