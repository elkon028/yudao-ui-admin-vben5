import type { VbenFormSchema } from '#/adapter/form'
import type { ActionClickEvent, VxeTableGridOptions } from '#/adapter/vxe-table'

import { z } from '#/adapter/form'
import { CommonStatusEnum, DICT_TYPE, getDictOptions } from '#/utils'

export const useMainSearchSchema = () => [
  { label: '套餐名称', field: 'name', type: 'Input' },
  { label: '租户状态', field: 'status', type: 'Select', options: getDictOptions(DICT_TYPE.COMMON_STATUS, 'number') },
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

/** 新增/修改的表单 */
export function useMainFormSchema(): VbenFormSchema[] {
  return [
    {
      fieldName: 'id',
      component: 'Input',
      dependencies: {
        triggerFields: [''],
        show: () => false,
      },
    },
    {
      fieldName: 'name',
      label: '套餐名称',
      component: 'Input',
      componentProps: {
        maxlength: 20,
      },
      rules: 'required',
    },
    {
      fieldName: 'menuIds',
      label: '菜单权限',
      component: 'Input',
    },
    {
      fieldName: 'status',
      label: '状态',
      component: 'RadioGroup',
      componentProps: {
        options: getDictOptions(DICT_TYPE.COMMON_STATUS, 'number'),
      },
      rules: z.number().default(CommonStatusEnum.ENABLE),
    },
    {
      fieldName: 'remark',
      label: '备注',
      component: 'Input',
      componentProps: {
        type: 'textarea',
        maxlength: 60,
      },
    },
  ]
}
