export const formColumns = [
  { label: '表名称', field: 'tableName', type: 'Input' },
  { label: '表描述', field: 'tableComment', type: 'Input' },
  { label: '创建时间', field: 'createTime', type: 'DatePicker', props: { type: 'daterange' } },
]

export const gridColumns = [
  { title: '序号', type: 'seq', width: 50 },
  { title: '数据源', field: 'dataSource', align: 'left', slots: { default: 'dataSource' } },
  { title: '表名称', field: 'tableName' },
  { title: '表描述', field: 'tableComment' },
  { title: '实体', field: 'className' },
  { title: '创建时间', field: 'createTime', formatter: 'formatDateTime' },
  { title: '更新时间', field: 'updateTime', formatter: 'formatDateTime' },
  { title: '操作', slots: { default: 'action' } },
]
