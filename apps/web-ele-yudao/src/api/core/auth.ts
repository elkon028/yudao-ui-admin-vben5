import { baseRequestClient, requestClient } from '#/api/request'

export namespace AuthApi {
  /** 登录接口参数 */
  export interface LoginParams {
    password?: string
    username?: string
  }

  /** 登录接口返回值 */
  export interface LoginResult {
    userId: number
    accessToken: string
    refreshToken: string
    expiresTime: number
  }
}

/**
 * 登录
 */
export async function loginApi(data: AuthApi.LoginParams) {
  return requestClient.post<AuthApi.LoginResult>('/system/auth/login', data)
}

/**
 * 刷新accessToken
 */
export async function refreshTokenApi(refreshToken: null | string) {
  return baseRequestClient.post<AuthApi.LoginResult>('/system/auth/refresh-token', {
    refreshToken,
  })
}

/**
 * 退出登录
 */
export async function logoutApi() {
  return requestClient.post('/system/auth/logout')
}

/**
 * 获取用户权限码
 */
export async function getAccessCodesApi() {
  return requestClient.get<string[]>('/system/auth/codes')
}
