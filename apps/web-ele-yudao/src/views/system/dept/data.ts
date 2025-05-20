import type { ActionClickEvent, VxeTableGridOptions } from '#/adapter/vxe-table'

import { DICT_TYPE } from '#/utils'

export const formColumns = [
  { label: '部门名称', field: 'name', type: 'Input' },
  { label: '创建时间', field: 'createTime', type: 'DatePicker', props: { type: 'daterange' } },
]

export const gridColumns = (onActionClick: ActionClickEvent): VxeTableGridOptions['columns'] => [
  { title: '部门编号', field: 'id', align: 'center' },
  { title: '部门名称', field: 'name', treeNode: true },
  { title: '负责人', field: 'leaderUser' },
  { title: '排序值', field: 'sort', align: 'center' },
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
        { text: '编辑', name: 'edit', code: ['system:dept:update'] },
        { text: '删除', name: 'delete', code: ['system:dept:delete'] },
      ],
    },
  },
]
