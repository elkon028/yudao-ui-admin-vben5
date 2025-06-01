import type { VbenFormSchema } from '#/adapter/form'
import type { ActionClickEvent, VxeTableGridOptions } from '#/adapter/vxe-table'
import type { InfraConfig } from '#/api'

import { DICT_TYPE, getDictOptions } from '#/utils'

/** 列表的搜索表单 */
export const useMainSearchSchema = () => [
  { label: '参数名称', field: 'name', type: 'Input' },
  { label: '参数键名', field: 'key', type: 'Input' },
  { label: '参数类型', field: 'type', type: 'Select', options: getDictOptions(DICT_TYPE.INFRA_CONFIG_TYPE, 'number') },
  { label: '创建时间', field: 'createTime', type: 'DatePicker', props: { type: 'daterange' } },
]

/** 列表的字段 */
export function useMainGridColumns<T = InfraConfig.Config>(
  onActionClick: ActionClickEvent<T>,
): VxeTableGridOptions['columns'] {
  return [
    { field: 'id', title: '参数主键', minWidth: 100, align: 'center' },
    { field: 'category', title: '参数分类', minWidth: 120 },
    { field: 'name', title: '参数名称', minWidth: 200 },
    { field: 'key', title: '参数键名', minWidth: 200 },
    { field: 'value', title: '参数键值', minWidth: 150 },
    {
      field: 'visible',
      title: '是否可见',
      minWidth: 100,
      align: 'center',
      cellRender: {
        name: 'CellDict',
        props: { type: DICT_TYPE.INFRA_BOOLEAN_STRING },
      },
    },
    {
      field: 'type',
      title: '参数类型',
      minWidth: 100,
      align: 'center',
      cellRender: {
        name: 'CellDict',
        props: { type: DICT_TYPE.INFRA_CONFIG_TYPE },
      },
    },
    { field: 'remark', title: '备注', minWidth: 150 },
    { field: 'createTime', title: '创建时间', minWidth: 180, formatter: 'formatDateTime' },
    {
      field: 'operation',
      title: '操作',
      minWidth: 130,
      align: 'center',
      fixed: 'right',
      cellRender: {
        attrs: { click: onActionClick },
        name: 'CellAction',
        options: [
          { code: 'edit', access: ['infra:config:update'] },
          { code: 'delete', access: ['infra:config:delete'] },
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
      fieldName: 'category',
      label: '参数分类',
      component: 'Input',
      componentProps: {
        maxlength: 20,
        placeholder: '请输入参数分类',
      },
      rules: 'required',
    },
    {
      fieldName: 'name',
      label: '参数名称',
      component: 'Input',
      componentProps: {
        maxlength: 30,
        placeholder: '请输入参数名称',
      },
      rules: 'required',
    },
    {
      fieldName: 'key',
      label: '参数键名',
      component: 'Input',
      componentProps: {
        maxlength: 60,
        placeholder: '请输入参数键名',
      },
      rules: 'required',
    },
    {
      fieldName: 'value',
      label: '参数键值',
      component: 'Input',
      componentProps: {
        maxlength: 60,
        placeholder: '请输入参数键值',
      },
      rules: 'required',
    },
    {
      fieldName: 'visible',
      label: '是否可见',
      component: 'RadioGroup',
      componentProps: {
        options: getDictOptions(DICT_TYPE.INFRA_BOOLEAN_STRING, 'boolean'),
      },
      defaultValue: true,
      rules: 'required',
    },
    {
      fieldName: 'remark',
      label: '备注',
      component: 'Input',
      componentProps: {
        type: 'textarea',
        maxlength: 60,
        placeholder: '请输入备注',
      },
    },
  ]
}
