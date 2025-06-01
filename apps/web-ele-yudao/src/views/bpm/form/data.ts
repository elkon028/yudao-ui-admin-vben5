import type { ActionClickEvent, VxeTableGridOptions } from '#/adapter/vxe-table'

import { DICT_TYPE } from '#/utils'

export const useMainSearchSchema = () => {
  return [{ label: '表单名称', field: 'name', type: 'Input' }]
}

export const useMainGridColumns = (onActionClick: ActionClickEvent): VxeTableGridOptions['columns'] => [
  { title: '表单编号', field: 'id', align: 'center', width: 100 },
  { title: '表单名称', field: 'name' },
  {
    title: '状态',
    field: 'status',
    align: 'center',
    width: 120,
    cellRender: { name: 'CellDict', props: { type: DICT_TYPE.COMMON_STATUS } },
  },
  { title: '创建时间', field: 'createTime', formatter: 'formatDateTime', width: 160 },
  {
    title: '操作',
    width: 220,
    cellRender: {
      name: 'CellAction',
      attrs: { click: onActionClick },
      options: [
        { text: '编辑', code: 'edit', access: ['bpm:form:update'] },
        { text: '删除', code: 'delete', access: ['bpm:form:delete'] },
      ],
    },
  },
]
