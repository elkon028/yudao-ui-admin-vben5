import { DICT_TYPE, getIntDictOptions } from '#/utils'

export const formColumns = [
  { label: '角色名称', field: 'name', type: 'Input' },
  { label: '角色标识', field: 'code', type: 'Input' },
  { label: '角色状态', field: 'status', type: 'Select', options: getIntDictOptions(DICT_TYPE.COMMON_STATUS) },
  { label: '创建时间', field: 'createTime', type: 'DatePicker', props: { type: 'daterange' } },
]

export const gridColumns = [
  { title: '角色编号', field: 'id', align: 'center' },
  { title: '角色名称', field: 'name' },
  { title: '角色类型', field: 'type', align: 'center', slots: { default: 'type' } },
  { title: '角色标识', field: 'code', align: 'center' },
  { title: '显示顺序', field: 'sort', align: 'center' },
  { title: '状态', field: 'status', align: 'center', slots: { default: 'status' } },
  { title: '备注', field: 'remark' },
  { title: '创建时间', field: 'createTime', formatter: 'formatDateTime' },
  { title: '操作', slots: { default: 'action' } },
]
