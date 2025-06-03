import type { VbenFormSchema } from '#/adapter/form'
import type { ActionClickEvent, VxeTableGridOptions } from '#/adapter/vxe-table'
import type { InfraDataSourceConfig } from '#/api'

/** 列表的字段 */
export function useMainGridColumns<T = InfraDataSourceConfig.DataSourceConfig>(
  onActionClick: ActionClickEvent<T>,
): VxeTableGridOptions['columns'] {
  return [
    {
      field: 'id',
      title: '主键编号',
      align: 'center',
      minWidth: 100,
    },
    {
      field: 'name',
      title: '数据源名称',
      minWidth: 150,
    },
    {
      field: 'url',
      title: '数据源连接',
      minWidth: 300,
    },
    {
      field: 'username',
      title: '用户名',
      minWidth: 120,
    },
    {
      field: 'createTime',
      title: '创建时间',
      minWidth: 180,
      formatter: 'formatDateTime',
    },
    {
      title: '操作',
      cellRender: {
        attrs: { click: onActionClick },
        name: 'CellAction',
        options: [
          {
            code: 'edit',
            text: '修改',
            disabled: ({ row }: any) => !row.id,
            access: ['infra:data-source-config:update'],
          },
          {
            code: 'delete',
            text: '删除',
            icon: 'carbon:checkmark-outline',
            disabled: ({ row }: any) => !row.id,
            access: ['infra:data-source-config:delete'],
          },
        ],
      },
    },
  ]
}

/** 新增/修改的表单 */
export function useMainFormSchema(): VbenFormSchema[] {
  return [
    {
      component: 'Input',
      fieldName: 'id',
      dependencies: {
        triggerFields: [''],
        show: () => false,
      },
    },
    {
      fieldName: 'name',
      label: '数据源名称',
      component: 'Input',
      componentProps: {
        placeholder: '请输入数据源名称',
      },
      rules: 'required',
    },
    {
      fieldName: 'url',
      label: '数据源连接',
      component: 'Input',
      componentProps: {
        placeholder: '请输入数据源连接',
      },
      rules: 'required',
    },
    {
      fieldName: 'username',
      label: '用户名',
      component: 'Input',
      componentProps: {
        placeholder: '请输入用户名',
      },
      rules: 'required',
    },
    {
      fieldName: 'password',
      label: '密码',
      component: 'Input',
      componentProps: {
        autocomplete: 'new-password',
        placeholder: '请输入密码',
        type: 'password',
      },
      rules: 'required',
    },
  ]
}
