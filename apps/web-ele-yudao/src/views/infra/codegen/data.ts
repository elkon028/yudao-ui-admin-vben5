import type { ActionClickEvent, VxeTableGridOptions } from '#/adapter/vxe-table'

export const formColumns = [
  { label: '表名称', field: 'tableName', type: 'Input' },
  { label: '表描述', field: 'tableComment', type: 'Input' },
  { label: '创建时间', field: 'createTime', type: 'DatePicker', props: { type: 'daterange' } },
]

export const gridColumns = (onActionClick: ActionClickEvent): VxeTableGridOptions['columns'] => [
  { title: '序号', type: 'seq', width: 50 },
  { title: '数据源', field: 'dataSource', align: 'left', slots: { default: 'dataSource' } },
  { title: '表名称', field: 'tableName' },
  { title: '表描述', field: 'tableComment' },
  { title: '实体', field: 'className' },
  { title: '创建时间', field: 'createTime', formatter: 'formatDateTime' },
  { title: '更新时间', field: 'updateTime', formatter: 'formatDateTime' },
  {
    title: '操作',
    cellRender: {
      name: 'CellAction',
      attrs: { click: onActionClick },
      options: [
        { text: '编辑', code: 'edit', access: ['infra:codegen:update'] },
        { text: '删除', code: 'delete', access: ['infra:codegen:delete'] },
        { text: '预览', code: 'preview', icon: 'carbon:content-view', access: ['infra:codegen:preview'] },
        { text: '同步', code: 'aync', icon: 'carbon:async', access: ['infra:codegen:update'] },
        { text: '生成代码', code: 'download', icon: 'carbon:download', access: ['infra:codegen:download'] },
      ],
    },
  },
]
