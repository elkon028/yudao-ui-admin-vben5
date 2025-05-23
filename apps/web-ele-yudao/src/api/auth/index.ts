import type { AuthPermissionInfo } from '@vben/types'

import { baseRequestClient, requestClient } from '#/api/request'

export namespace Auth {
  /** 登录接口参数 */
  export interface LoginParams {
    password?: string
    username?: string
    captchaVerification?: string
    // 绑定社交登录时，需要传递如下参数
    socialType?: number
    socialCode?: string
    socialState?: string
  }

  /** 登录接口返回值 */
  export interface LoginResult {
    userId: number
    accessToken: string
    refreshToken: string
    expiresTime: number
  }

  /** 租户信息返回值 */
  export interface TenantResult {
    id: number
    name: string
  }

  /** 手机验证码获取接口参数 */
  export interface SmsCodeParams {
    mobile: string
    scene: number
  }

  /** 手机验证码登录接口参数 */
  export interface SmsLoginParams {
    mobile: string
    code: string
  }

  /** 注册接口参数 */
  export interface RegisterParams {
    username: string
    password: string
    captchaVerification: string
  }

  /** 重置密码接口参数 */
  export interface ResetPasswordParams {
    password: string
    mobile: string
    code: string
  }

  /** 社交快捷登录接口参数 */
  export interface SocialLoginParams {
    type: number
    code: string
    state: string
  }
}

export const AuthApi = {
  /**
   * 登录
   */
  loginApi(data: Auth.LoginParams) {
    return requestClient.post<Auth.LoginResult>('/system/auth/login', data)
  },

  /**
   * 刷新accessToken
   */
  refreshTokenApi(refreshToken: null | string) {
    return baseRequestClient.post('/system/auth/refresh-token', { refreshToken })
  },

  /** 退出登录 */
  logoutApi(accessToken: string) {
    return baseRequestClient.post(
      '/system/auth/logout',
      {},
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      },
    )
  },

  /** 获取权限信息 */
  getAuthPermissionInfoApi() {
    return requestClient.get<AuthPermissionInfo>('/system/auth/get-permission-info')
  },

  /** 获取租户列表 */
  getTenantSimpleList() {
    return requestClient.get<Auth.TenantResult[]>(`/system/tenant/simple-list`)
  },

  /** 使用租户域名，获得租户信息 */
  getTenantByWebsite(website: string) {
    return requestClient.get<Auth.TenantResult>(`/system/tenant/get-by-website?website=${website}`)
  },

  /** 获取验证码 */
  getCaptcha(data: any) {
    return baseRequestClient.post('/system/captcha/get', data)
  },

  /** 校验验证码 */
  checkCaptcha(data: any) {
    return baseRequestClient.post('/system/captcha/check', data)
  },

  /** 获取登录验证码 */
  sendSmsCode(data: Auth.SmsCodeParams) {
    return requestClient.post('/system/auth/send-sms-code', data)
  },

  /** 短信验证码登录 */
  smsLogin(data: Auth.SmsLoginParams) {
    return requestClient.post('/system/auth/sms-login', data)
  },

  /** 注册 */
  register(data: Auth.RegisterParams) {
    return requestClient.post('/system/auth/register', data)
  },

  /** 通过短信重置密码 */
  smsResetPassword(data: Auth.ResetPasswordParams) {
    return requestClient.post('/system/auth/reset-password', data)
  },

  /** 社交授权的跳转 */
  socialAuthRedirect(type: number, redirectUri: string) {
    return requestClient.get('/system/auth/social-auth-redirect', {
      params: {
        type,
        redirectUri,
      },
    })
  },

  /** 社交快捷登录 */
  socialLogin(data: Auth.SocialLoginParams) {
    return requestClient.post<Auth.LoginResult>('/system/auth/social-login', data)
  },
}
