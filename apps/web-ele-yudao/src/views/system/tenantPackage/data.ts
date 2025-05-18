import { DICT_TYPE, getIntDictOptions } from '#/utils'

export const formColumns = [
  { label: '套餐名称', field: 'name', type: 'Input' },
  { label: '租户状态', field: 'status', type: 'Select', options: getIntDictOptions(DICT_TYPE.COMMON_STATUS) },
  { label: '创建时间', field: 'createTime', type: 'DatePicker', props: { type: 'daterange' } },
]

export const gridColumns = [
  { title: '套餐编号', field: 'id', align: 'center' },
  { title: '套餐名称', field: 'name' },
  { title: '状态', field: 'status', align: 'center', slots: { default: 'status' } },
  { title: '备注', field: 'remark' },
  { title: '创建时间', field: 'createTime', formatter: 'formatDateTime' },
  { title: '操作', slots: { default: 'action' } },
]
