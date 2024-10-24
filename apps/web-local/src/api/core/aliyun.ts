import OSS from 'ali-oss'

import { requestClient } from '#/api/request'

const aliyunApi = {
  stsToken: async () => {
    return requestClient.post<KeyValue>('/v1/aliyun/sts-token')
  },
}

/**
 * 创建 OSS 客户端
 */
export async function useOssClient(): Promise<OSS> {
  const result = await aliyunApi.stsToken()
  const ossClient = new OSS({
    bucket: import.meta.env.VITE_ALIYUN_OSS_BUCKET,
    region: import.meta.env.VITE_ALIYUN_OSS_REGION,
    refreshSTSTokenInterval: import.meta.env.VITE_ALIYUN_OSS_REFRESH_STS_TOKEN_INTERVAL,
    accessKeyId: result.AccessKeyId,
    accessKeySecret: result.AccessKeySecret,
    stsToken: result.SecurityToken,
    refreshSTSToken: async () => {
      const result = await aliyunApi.stsToken()
      return {
        accessKeyId: result.AccessKeyId,
        accessKeySecret: result.AccessKeySecret,
        stsToken: result.SecurityToken,
      }
    },
  })

  return ossClient
}
