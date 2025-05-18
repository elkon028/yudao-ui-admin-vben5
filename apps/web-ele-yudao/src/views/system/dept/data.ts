export const formColumns = [
  { label: '部门名称', field: 'name', type: 'Input' },
  { label: '创建时间', field: 'createTime', type: 'DatePicker', props: { type: 'daterange' } },
]

export const gridColumns = [
  { title: '部门编号', field: 'id', align: 'center' },
  { title: '部门名称', field: 'name', treeNode: true },
  { title: '负责人', field: 'leaderUser' },
  { title: '排序值', field: 'sort', align: 'center' },
  { title: '状态', field: 'status', align: 'center', slots: { default: 'status' } },
  { title: '创建时间', field: 'createTime', formatter: 'formatDateTime' },
  { title: '操作', slots: { default: 'action' } },
]
