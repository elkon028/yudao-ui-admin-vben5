import type { ActionClickEvent, VxeTableGridOptions } from '#/adapter/vxe-table'

import { DICT_TYPE, getIntDictOptions } from '#/utils'

export const useMainSearchSchema = () => [
  { label: '角色名称', field: 'name', type: 'Input' },
  { label: '角色标识', field: 'code', type: 'Input' },
  { label: '角色状态', field: 'status', type: 'Select', options: getIntDictOptions(DICT_TYPE.COMMON_STATUS) },
  { label: '创建时间', field: 'createTime', type: 'DatePicker', props: { type: 'daterange' } },
]

export const useMainGridColumns = (onActionClick: ActionClickEvent): VxeTableGridOptions['columns'] => [
  { title: '角色编号', field: 'id', align: 'center' },
  { title: '角色名称', field: 'name' },
  {
    title: '角色类型',
    field: 'type',
    align: 'center',
    cellRender: { name: 'CellDict', props: { type: DICT_TYPE.SYSTEM_ROLE_TYPE } },
  },
  { title: '角色标识', field: 'code', align: 'center' },
  { title: '显示顺序', field: 'sort', align: 'center' },
  {
    title: '状态',
    field: 'status',
    align: 'center',
    cellRender: { name: 'CellDict', props: { type: DICT_TYPE.COMMON_STATUS } },
  },
  { title: '备注', field: 'remark' },
  { title: '创建时间', field: 'createTime', formatter: 'formatDateTime' },
  {
    title: '操作',
    cellRender: {
      name: 'CellAction',
      attrs: { click: onActionClick },
      options: [
        { text: '编辑', code: 'edit', access: ['system:role:update'] },
        { text: '删除', code: 'delete', access: ['system:role:delete'] },
        {
          text: '数据权限',
          icon: 'carbon:data-view-alt',
          code: 'assignDataPermission',
          access: ['system:permission:assign-role-data-scope'],
        },
        {
          text: '菜单权限',
          icon: 'carbon:list-checked-mirror',
          code: 'assignMenuPermission',
          access: ['system:permission:assign-role-menu'],
        },
      ],
    },
  },
]
