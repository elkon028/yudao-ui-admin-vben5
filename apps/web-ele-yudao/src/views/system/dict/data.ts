import type { VbenFormSchema } from '#/adapter/form'
import type { ActionClickEvent, VxeGlobalRendererHandles, VxeTableGridOptions } from '#/adapter/vxe-table'

import { z } from '#/adapter/form'
import { CommonStatusEnum, DICT_TYPE, getDictOptions } from '#/utils'

export const formColumns = [
  { label: '字典名称', field: 'name', type: 'Input' },
  { label: '字典状态', field: 'status', type: 'Select', options: getDictOptions(DICT_TYPE.COMMON_STATUS, 'number') },
  { label: '创建时间', field: 'createTime', type: 'DatePicker', props: { type: 'daterange' } },
]

export const gridColumns = (onActionClick: ActionClickEvent): VxeTableGridOptions['columns'] => [
  { title: '序号', type: 'seq', width: 50 },
  { title: '字典值', type: 'expand', align: 'center', width: 80, slots: { content: 'expand_content' } },
  { title: '字典编号', field: 'id', align: 'center' },
  { title: '字典名称', field: 'name' },
  { title: '字典类型', field: 'type' },
  { title: '备注', field: 'remark' },
  {
    title: '状态',
    field: 'status',
    align: 'center',
    cellRender: { name: 'CellDict', props: { type: DICT_TYPE.COMMON_STATUS } },
  },
  { title: '创建时间', field: 'createTime', formatter: 'formatDateTime' },
  {
    title: '操作',
    cellRender: {
      name: 'CellAction',
      attrs: { click: onActionClick },
      options: [
        { text: '编辑', name: 'edit', code: ['system:dict:update'] },
        { text: '删除', name: 'delete', code: ['system:dict:delete'] },
      ],
    },
  },
]

const colorOptions = [
  { value: '', label: '无' },
  { value: 'processing', label: '主要' },
  { value: 'success', label: '成功' },
  { value: 'default', label: '默认' },
  { value: 'warning', label: '警告' },
  { value: 'error', label: '危险' },
  { value: 'pink', label: 'pink' },
  { value: 'red', label: 'red' },
  { value: 'orange', label: 'orange' },
  { value: 'green', label: 'green' },
  { value: 'cyan', label: 'cyan' },
  { value: 'blue', label: 'blue' },
  { value: 'purple', label: 'purple' },
]

export function dataGridColumns(onActionClick: ActionClickEvent): VxeTableGridOptions['columns'] {
  return [
    { title: '字典编码', field: 'id' },
    {
      title: '字典标签',
      field: 'label',
      align: 'center',
      editRender: {
        name: 'VxeInput',
        props: {
          align: 'center',
          className: 'px-2',
          clearable: true,
          maxlength: 15,
          placeholder: '请输入字典标签',
        },
      },
    },
    {
      title: '字典键值',
      field: 'value',
      align: 'center',
      editRender: {
        name: 'VxeInput',
        showNegativeStatus: true, // 显示负数状态(标红)
        props: {
          align: 'center',
          className: 'px-2',
          clearable: true,
          maxlength: 20,
          placeholder: '请输入字典键值',
        },
      },
    },
    {
      title: '字典排序',
      field: 'sort',
      align: 'center',
      editRender: {
        name: 'VxeNumberInput',
        defaultValue: 0,
        props: { type: 'integer', min: 0, align: 'center' },
      },
    },
    {
      title: '状态',
      field: 'status',
      align: 'center',
      cellRender: {
        name: 'CellDict',
        props: { type: DICT_TYPE.COMMON_STATUS },
      },
      editRender: {
        name: 'VxeSelect',
        options: getDictOptions(DICT_TYPE.COMMON_STATUS, 'number'),
      },
    },
    {
      title: '颜色类型',
      field: 'colorType',
      align: 'center',
      editRender: {
        name: 'VxeSelect',
        options: colorOptions,
        props: { align: 'center', clearable: true },
      },
    },
    {
      title: 'CSS Class',
      field: 'cssClass',
      align: 'center',
      editRender: {
        name: 'VxeInput',
        props: {
          align: 'center',
          className: 'px-2',
          clearable: true,
          maxlength: 7,
          placeholder: '例如 #108ee9',
        },
      },
    },
    {
      title: '备注',
      field: 'remark',
      editRender: {
        name: 'VxeInput',
        props: {
          className: 'px-2',
          clearable: true,
          maxlength: 60,
          placeholder: '请输入备注',
        },
      },
    },
    { title: '创建时间', field: 'createTime', formatter: 'formatDateTime' },
    {
      title: '操作',
      cellRender: {
        name: 'CellAction',
        attrs: { click: onActionClick },
        options: [
          {
            text: '保存',
            name: 'update',
            type: 'primary',
            icon: 'carbon:save',
            code: ['system:dict:update'],
            disabled: ({ $grid, row }: VxeGlobalRendererHandles.RenderTableDefaultParams) => {
              return !$grid?.isUpdateByRow(row) && row.id > 0
            },
          },
          { text: '删除', name: 'delete', code: ['system:dict:delete'] },
        ],
      },
    },
  ]
}

/** 类型新增/修改的表单 */
export function useTypeFormSchema(): VbenFormSchema[] {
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
      label: '字典名称',
      component: 'Input',
      componentProps: {
        maxlength: 20,
        showWordLimit: true,
        placeholder: '请输入字典名称',
      },
      rules: 'required',
    },
    {
      fieldName: 'type',
      label: '字典类型',
      component: 'Input',
      componentProps: (values) => {
        return {
          placeholder: '请输入字典类型',
          disabled: !!values.id,
          maxlength: 40,
          showWordLimit: true,
        }
      },
      rules: 'required',
      dependencies: {
        triggerFields: [''],
      },
    },
    {
      fieldName: 'status',
      label: '状态',
      component: 'RadioGroup',
      componentProps: {
        options: getDictOptions(DICT_TYPE.COMMON_STATUS, 'number'),
        buttonStyle: 'solid',
        optionType: 'button',
      },
      rules: z.number().default(CommonStatusEnum.ENABLE),
    },
    {
      fieldName: 'remark',
      label: '备注',
      component: 'Input',
      componentProps: {
        maxlength: 60,
        showWordLimit: true,
        placeholder: '请输入备注',
      },
    },
  ]
}
