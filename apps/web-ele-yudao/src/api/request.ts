/**
 * 该文件可自行根据业务逻辑进行调整
 */
import type { RequestClientOptions } from '@vben/request'

import { useAppConfig } from '@vben/hooks'
import { preferences } from '@vben/preferences'
import {
  authenticateResponseInterceptor,
  defaultResponseInterceptor,
  errorMessageResponseInterceptor,
  RequestClient,
} from '@vben/request'
import { useAccessStore } from '@vben/stores'

import { ElMessage } from 'element-plus'
import qs from 'qs'

import { useAuthStore } from '#/store'
import { isObject, isTenantEnable } from '#/utils'

import { refreshTokenApi } from './core'

const { apiURL } = useAppConfig(import.meta.env, import.meta.env.PROD)

function createRequestClient(baseURL: string, options?: RequestClientOptions) {
  const client = new RequestClient({ ...options, baseURL })

  /**
   * 重新认证逻辑
   */
  async function doReAuthenticate() {
    console.warn('Access token or refresh token is invalid or expired. ')
    const accessStore = useAccessStore()
    const authStore = useAuthStore()
    accessStore.setAccessToken(null)
    if (preferences.app.loginExpiredMode === 'modal' && accessStore.isAccessChecked) {
      accessStore.setLoginExpired(true)
    } else {
      await authStore.logout()
    }
  }

  /**
   * 刷新token逻辑
   */
  async function doRefreshToken() {
    const accessStore = useAccessStore()
    if (!accessStore.refreshToken) {
      throw new Error('Refresh token is null!')
    }

    const resp = await refreshTokenApi(accessStore.refreshToken)
    const { refreshToken = null, accessToken = null } = resp?.data?.data ?? {}
    // 这里一定要抛出 resp.data，从而触发 authenticateResponseInterceptor 中，刷新令牌失败！！！
    if (!accessToken) {
      throw resp.data
    }

    accessStore.setAccessToken(accessToken)
    accessStore.setRefreshToken(refreshToken)
    return accessToken
  }

  function formatToken(token: null | string) {
    return token ? `Bearer ${token}` : null
  }

  // 请求头处理
  client.addRequestInterceptor({
    fulfilled: async (config) => {
      const accessStore = useAccessStore()

      config.headers.Authorization = formatToken(accessStore.accessToken)
      config.headers['Accept-Language'] = preferences.app.locale
      // 添加租户编号
      config.headers['tenant-id'] = isTenantEnable() ? accessStore.tenantId : undefined
      // 只有登录时，才设置 visit-tenant-id 访问租户
      config.headers['visit-tenant-id'] = isTenantEnable() ? accessStore.visitTenantId : undefined

      return config
    },
  })

  // 处理返回的响应数据格式
  client.addResponseInterceptor(
    defaultResponseInterceptor({
      successCode: 0,
      codeField: 'code',
      dataField: (responseData) => {
        if (
          isObject(responseData.data) &&
          'tableConfig' in responseData &&
          'list' in responseData.data &&
          'total' in responseData.data
        ) {
          return {
            list: responseData.data.list,
            total: responseData.data.total,
            tableConfig: responseData.tableConfig,
          }
        }
        return responseData.data
      },
    }),
  )

  // token过期的处理
  client.addResponseInterceptor(
    authenticateResponseInterceptor({
      client,
      doReAuthenticate,
      doRefreshToken,
      enableRefreshToken: preferences.app.enableRefreshToken,
      formatToken,
    }),
  )

  // 通用的错误处理,如果没有进入上面的错误处理逻辑，就会进入这里
  client.addResponseInterceptor(
    errorMessageResponseInterceptor(async (msg: string, error) => {
      // 这里可以根据业务进行定制,你可以拿到 error 内的信息进行定制化处理，根据不同的 code 做不同的提示，而不是直接使用 message.error 提示 msg
      // 当前mock接口返回的错误字段是 error 或者 message
      const responseData = error?.response?.data ?? {}
      const errorMessage = responseData?.error ?? responseData?.message ?? responseData.msg ?? ''

      /** 添加错误码判断 */
      const errorCode = error?.data?.code
      // 特殊：避免 401 “账号未登录”，重复提示。因为，此时会跳转到登录界面，只需提示一次！！！
      if (errorCode === 401) {
        return
      }

      // 如果没有错误信息，则会根据状态码进行提示
      ElMessage.error(errorMessage || msg)
    }),
  )

  return client
}

export const requestClient = createRequestClient(apiURL, {
  responseReturn: 'data',
  // axios get请求 params 带数组参数的处理
  // from origin 'url' has been blocked by CORS policy
  paramsSerializer(params) {
    // 'repeat' | 'comma' | 'brackets' | 'indices'
    return qs.stringify(params, { arrayFormat: 'repeat' })
  },
})

export const baseRequestClient = new RequestClient({ baseURL: apiURL })
baseRequestClient.addRequestInterceptor({
  fulfilled: (config) => {
    const accessStore = useAccessStore()
    // 添加租户编号
    config.headers['tenant-id'] = isTenantEnable() ? accessStore.tenantId : undefined
    // 只有登录时，才设置 visit-tenant-id 访问租户
    config.headers['visit-tenant-id'] = isTenantEnable() ? accessStore.visitTenantId : undefined
    return config
  },
})
