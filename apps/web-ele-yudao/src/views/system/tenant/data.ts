import { DICT_TYPE, getIntDictOptions } from '#/utils'

export const formColumns = [
  { label: '租户名称', field: 'name', type: 'Input' },
  { label: '租户状态', field: 'status', type: 'Select', options: getIntDictOptions(DICT_TYPE.COMMON_STATUS) },
  { label: '创建时间', field: 'createTime', type: 'DatePicker', props: { type: 'daterange' } },
]

export const gridColumns = [
  { title: '租户编号', field: 'id', align: 'center' },
  { title: '租户名称', field: 'name' },
  { title: '租户套餐', field: 'packageId', align: 'center', slots: { default: 'package' } },
  { title: '联系人', field: 'contactName', align: 'center' },
  { title: '联系手机', field: 'contactMobile', align: 'center' },
  {
    title: '账号额度',
    field: 'accountCount',
    align: 'center',
    className: 'text-red-500',
    formatter: ({ cellValue }: { cellValue: number }) => {
      return `¥${cellValue}`
    },
  },
  { title: '绑定域名', field: 'website' },
  { title: '租户状态', field: 'status', align: 'center', slots: { default: 'status' } },
  { title: '过期时间', field: 'expireTime', formatter: 'formatDateTime' },
  { title: '创建时间', field: 'createTime', formatter: 'formatDateTime' },
  { title: '操作', slots: { default: 'action' } },
]
