import type { ActionClickEvent, VxeTableGridOptions } from '#/adapter/vxe-table'

import { DICT_TYPE, getIntDictOptions } from '#/utils'

export const useMainSearchSchema = () => [
  { label: '套餐名称', field: 'name', type: 'Input' },
  { label: '租户状态', field: 'status', type: 'Select', options: getIntDictOptions(DICT_TYPE.COMMON_STATUS) },
  { label: '创建时间', field: 'createTime', type: 'DatePicker', props: { type: 'daterange' } },
]

export const useMainGridColumns = (onActionClick: ActionClickEvent): VxeTableGridOptions['columns'] => [
  { title: '套餐编号', field: 'id', align: 'center' },
  { title: '套餐名称', field: 'name' },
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
        { text: '编辑', code: 'edit', access: ['system:tenant-package:update'] },
        { text: '删除', code: 'delete', access: ['system:tenant-package:delete'] },
      ],
    },
  },
]
