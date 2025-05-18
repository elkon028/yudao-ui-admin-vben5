import { DICT_TYPE, getIntDictOptions } from '#/utils'

export const formColumns = [
  { label: '用户名称', field: 'username', type: 'Input' },
  { label: '手机号码', field: 'mobile', type: 'Input' },
  { label: '状态', field: 'status', type: 'Select', options: getIntDictOptions(DICT_TYPE.COMMON_STATUS) },
  { label: '创建时间', field: 'createTime', type: 'DatePicker', props: { type: 'daterange' } },
]

export const gridColumns = [
  { field: 'id', title: '用户编号', align: 'center' },
  { title: '用户名称', field: 'username' },
  { title: '用户昵称', field: 'nickname' },
  { title: '部门', field: 'deptName' },
  { title: '邮箱', field: 'email' },
  { title: '手机号', field: 'mobile' },
  { title: '状态', field: 'status', align: 'center', slots: { default: 'status' } },
  { title: '创建时间', field: 'createTime', formatter: 'formatDateTime' },
  { title: '操作', slots: { default: 'action' } },
]
