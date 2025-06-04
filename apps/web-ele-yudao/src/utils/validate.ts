import { z } from '#/adapter/form'

export const IPv4Schema = z
  .string({
    required_error: 'IP地址不能为空', // 处理空值/undefined
    invalid_type_error: 'IP地址必须是字符串', // 处理非字符串类型
  })
  .refine(
    (ip) => {
      const parts = ip.split('.')
      return (
        parts.length === 4 &&
        parts.every((part) => {
          const num = Number.parseInt(part, 10)
          return !Number.isNaN(num) && num >= 0 && num <= 255
        })
      )
    },
    { message: '必须是有效的IPv4格式（例如192.168.1.1）' },
  )
