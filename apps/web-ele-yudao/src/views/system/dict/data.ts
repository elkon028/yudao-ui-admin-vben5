import type { ActionClickEvent, VxeTableGridOptions } from '#/adapter/vxe-table'

import { DICT_TYPE, getIntDictOptions } from '#/utils'

export const formColumns = [
  { label: '字典名称', field: 'name', type: 'Input' },
  { label: '字典状态', field: 'status', type: 'Select', options: getIntDictOptions(DICT_TYPE.COMMON_STATUS) },
  { label: '创建时间', field: 'createTime', type: 'DatePicker', props: { type: 'daterange' } },
]

export const gridColumns = (onActionClick: ActionClickEvent): VxeTableGridOptions['columns'] => [
  { title: '序号', type: 'seq', width: 50 },
  { title: '字典编号', field: 'id', align: 'center' },
  { title: '字典名称', field: 'name' },
  { title: '字典类型', field: 'type' },
  { title: '备注', field: 'remark' },
  {
    title: '状态',
    field: 'status',
    align: 'center',
    cellRender: { name: 'CellDict', props: { type: DICT_TYPE.COMMON_STATUS } },
  },
  { title: '创建时间', field: 'createTime', formatter: 'formatDateTime' },
  {
    title: '操作',
    cellRender: {
      name: 'CellAction',
      attrs: { click: onActionClick },
      options: [
        { text: '编辑', name: 'edit', code: ['system:dict:update'] },
        { text: '删除', name: 'delete', code: ['system:dict:delete'] },
      ],
    },
  },
]
