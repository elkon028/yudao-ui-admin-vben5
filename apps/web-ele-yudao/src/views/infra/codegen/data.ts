import type { VbenFormSchema } from '#/adapter/form'
import type { ActionClickEvent, VxeTableGridOptions } from '#/adapter/vxe-table'

import { InfraDataSourceConfigApi } from '#/api'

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
        { text: '同步', code: 'aync', icon: 'carbon:renew', access: ['infra:codegen:update'] },
        { text: '下载', code: 'download', icon: 'carbon:download', access: ['infra:codegen:download'] },
      ],
    },
  },
]

/** 导入数据库表的表单 */
export const importTableFormSchema = [
  {
    label: '数据源',
    field: 'dataSourceConfigId',
    type: 'ApiSelect',
    placeholder: '请选择数据源',
    props: {
      api: async () => {
        const data = await InfraDataSourceConfigApi.getDataSourceConfigList()
        return data.map((item) => ({
          value: item.id,
          label: item.name,
        }))
      },
      autoSelect: 'first',
    },
  },
  { label: '表名称', field: 'name', type: 'Input' },
  { label: '表描述', field: 'comment', type: 'Input' },
]

export function useImportTableFormSchema(): VbenFormSchema[] {
  return [
    {
      fieldName: 'dataSourceConfigId',
      label: '数据源',
      component: 'ApiSelect',
      componentProps: {
        api: async () => {
          const data = await InfraDataSourceConfigApi.getDataSourceConfigList()
          return data.map((item) => ({
            value: item.id,
            label: item.name,
          }))
        },
        autoSelect: 'first',
        placeholder: '请选择数据源',
      },
      rules: 'selectRequired',
    },
    {
      label: '表名称',
      fieldName: 'name',
      component: 'Input',
      componentProps: {
        placeholder: '请输入表名称',
      },
    },
    {
      label: '表描述',
      fieldName: 'comment',
      component: 'Input',
      componentProps: {
        placeholder: '请输入表描述',
      },
    },
  ]
}

/** 导入数据库表表格列定义 */
export function useImportTableColumns(): VxeTableGridOptions['columns'] {
  return [
    { type: 'checkbox', width: 40 },
    { field: 'name', title: '表名称', minWidth: 200 },
    { field: 'comment', title: '表描述', minWidth: 200 },
  ]
}
