import { baseRequestClient, requestClient } from '#/api/request'

export namespace AuthApi {
  /** 登录接口参数 */
  export interface LoginParams {
    password?: string
    username?: string
  }

  /** 登录接口返回值 */
  export interface LoginResult {
    access_token: string
  }

  export interface RefreshTokenResult {
    data: string
    status: number
  }
}

/**
 * 登录
 */
export async function loginApi(data: AuthApi.LoginParams) {
  return requestClient.post<AuthApi.LoginResult>('/v1/auth/login', data)
}

/**
 * 刷新accessToken
 */
export async function refreshTokenApi() {
  return baseRequestClient.post<AuthApi.RefreshTokenResult>('/v1/auth/refresh', {
    withCredentials: true,
  })
}

/**
 * 退出登录
 */
export async function logoutApi() {
  return requestClient.post('/v1/auth/logout')
}

/**
 * 获取用户权限码
 */
export async function getAccessCodesApi() {
  return requestClient.post<string[]>('/v1/auth/codes')
}
