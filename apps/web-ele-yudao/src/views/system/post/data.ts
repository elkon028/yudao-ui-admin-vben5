import type { VbenFormSchema } from '#/adapter/form'
import type { ActionClickEvent, VxeTableGridOptions } from '#/adapter/vxe-table'

import { z } from '#/adapter/form'
import { CommonStatusEnum, DICT_TYPE, getDictOptions } from '#/utils'

export const formColumns = [
  { label: '岗位名称', field: 'name', type: 'Input' },
  { label: '岗位编码', field: 'code', type: 'Input' },
  { label: '岗位状态', field: 'status', type: 'Select', options: getDictOptions(DICT_TYPE.COMMON_STATUS, 'number') },
  { label: '创建时间', field: 'createTime', type: 'DatePicker', props: { type: 'daterange' } },
]

export const gridColumns = (onActionClick: ActionClickEvent): VxeTableGridOptions['columns'] => [
  { title: '岗位编号', field: 'id', align: 'center' },
  { title: '岗位名称', field: 'name' },
  { title: '岗位编码', field: 'code', align: 'center' },
  { title: '岗位顺序', field: 'sort', align: 'center' },
  {
    title: '状态',
    field: 'status',
    align: 'center',
    cellRender: { name: 'CellDict', props: { type: DICT_TYPE.COMMON_STATUS } },
  },
  { title: '岗位备注', field: 'remark' },
  { title: '创建时间', field: 'createTime', formatter: 'formatDateTime' },
  {
    title: '操作',
    cellRender: {
      name: 'CellAction',
      attrs: { click: onActionClick },
      options: [
        { text: '编辑', code: 'edit', access: ['system:post:update'] },
        { text: '删除', code: 'delete', access: ['system:post:delete'] },
      ],
    },
  },
]

/** 新增/修改的表单 */
export function useFormSchema(): VbenFormSchema[] {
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
      component: 'Input',
      fieldName: 'name',
      label: '岗位名称',
      rules: 'required',
      componentProps: {
        maxlength: 20,
        showWordLimit: true,
        placeholder: '请输入岗位名称',
      },
    },
    {
      component: 'Input',
      fieldName: 'code',
      label: '岗位编码',
      rules: 'required',
      componentProps: {
        maxlength: 20,
        showWordLimit: true,
        placeholder: '请输入岗位编码',
      },
    },
    {
      fieldName: 'sort',
      label: '显示顺序',
      component: 'InputNumber',
      componentProps: { min: 0 },
      rules: z.number().min(0).default(0),
    },
    {
      fieldName: 'status',
      label: '岗位状态',
      component: 'RadioGroup',
      componentProps: {
        options: getDictOptions(DICT_TYPE.COMMON_STATUS, 'number'),
      },
      rules: z.number().default(CommonStatusEnum.ENABLE),
    },
    {
      fieldName: 'remark',
      label: '岗位备注',
      component: 'Input',
      componentProps: {
        maxlength: 60,
        showWordLimit: true,
        placeholder: '请输入备注',
      },
    },
  ]
}
