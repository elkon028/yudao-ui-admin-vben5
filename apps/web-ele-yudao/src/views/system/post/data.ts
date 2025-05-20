import type { ActionClickEvent, VxeTableGridOptions } from '#/adapter/vxe-table'

import { DICT_TYPE, getIntDictOptions } from '#/utils'

export const formColumns = [
  { label: '岗位名称', field: 'name', type: 'Input' },
  { label: '岗位编码', field: 'code', type: 'Input' },
  { label: '岗位状态', field: 'status', type: 'Select', options: getIntDictOptions(DICT_TYPE.COMMON_STATUS) },
  { label: '创建时间', field: 'createTime', type: 'DatePicker', props: { type: 'daterange' } },
]

export const gridColumns = (onActionClick: ActionClickEvent): VxeTableGridOptions['columns'] => [
  { title: '岗位编号', field: 'id', align: 'center' },
  { title: '岗位名称', field: 'name' },
  { title: '岗位编码', field: 'code', align: 'center' },
  { title: '岗位顺序', field: 'sort', align: 'center' },
  {
    title: '状态',
    field: 'status',
    align: 'center',
    cellRender: { name: 'CellDict', props: { type: DICT_TYPE.COMMON_STATUS } },
  },
  { title: '岗位备注', field: 'remark' },
  { title: '创建时间', field: 'createTime', formatter: 'formatDateTime' },
  {
    title: '操作',
    cellRender: {
      name: 'CellAction',
      attrs: { click: onActionClick },
      options: [
        { text: '编辑', name: 'edit', code: ['system:post:update'] },
        { text: '删除', name: 'delete', code: ['system:post:delete'] },
      ],
    },
  },
]
