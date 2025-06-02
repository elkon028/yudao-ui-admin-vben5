import type { VbenFormSchema } from '#/adapter/form'
import type { ActionClickEvent, VxeTableGridOptions } from '#/adapter/vxe-table'

import { z } from '#/adapter/form'
import { CommonStatusEnum, DICT_TYPE, getDictOptions, SystemDataScopeEnum } from '#/utils'

export const useMainSearchSchema = () => [
  { label: '角色名称', field: 'name', type: 'Input' },
  { label: '角色标识', field: 'code', type: 'Input' },
  { label: '角色状态', field: 'status', type: 'Select', options: getDictOptions(DICT_TYPE.COMMON_STATUS, 'number') },
  { label: '创建时间', field: 'createTime', type: 'DatePicker', props: { type: 'daterange' } },
]

export const useMainGridColumns = (onActionClick: ActionClickEvent): VxeTableGridOptions['columns'] => [
  { title: '角色编号', field: 'id', align: 'center' },
  { title: '角色名称', field: 'name' },
  {
    title: '角色类型',
    field: 'type',
    align: 'center',
    cellRender: { name: 'CellDict', props: { type: DICT_TYPE.SYSTEM_ROLE_TYPE } },
  },
  { title: '角色标识', field: 'code', align: 'center' },
  { title: '显示顺序', field: 'sort', align: 'center' },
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
    width: 130,
    cellRender: {
      name: 'CellAction',
      attrs: { click: onActionClick },
      options: [
        { text: '编辑', code: 'edit', access: ['system:role:update'] },
        { text: '删除', code: 'delete', access: ['system:role:delete'] },
        {
          text: '数据权限',
          icon: 'carbon:data-view-alt',
          code: 'assign-data-permission',
          access: ['system:permission:assign-role-data-scope'],
        },
        {
          text: '菜单权限',
          icon: 'carbon:list-checked-mirror',
          code: 'assign-menu-permission',
          access: ['system:permission:assign-role-menu'],
        },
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
      label: '角色名称',
      component: 'Input',
      componentProps: {
        maxlength: 10,
      },
      rules: 'required',
    },
    {
      fieldName: 'code',
      label: '角色标识',
      component: 'Input',
      componentProps: {
        maxlength: 20,
      },
      rules: 'required',
    },
    {
      fieldName: 'sort',
      label: '显示顺序',
      component: 'InputNumber',
      componentProps: {
        min: 0,
        controlsPosition: 'right',
        placeholder: '请输入',
      },
      defaultValue: 0,
      rules: 'required',
    },
    {
      fieldName: 'status',
      label: '角色状态',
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
      label: '角色备注',
      component: 'Input',
      componentProps: {
        type: 'textarea',
        maxlength: 60,
      },
    },
  ]
}

/** 分配数据权限的表单 */
export function useAssignDataPermissionFormSchema(): VbenFormSchema[] {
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
      label: '角色名称',
      component: 'Input',
      componentProps: {
        disabled: true,
      },
    },
    {
      component: 'Input',
      fieldName: 'code',
      label: '角色标识',
      componentProps: {
        disabled: true,
      },
    },
    {
      component: 'Select',
      fieldName: 'dataScope',
      label: '权限范围',
      componentProps: {
        options: getDictOptions(DICT_TYPE.SYSTEM_DATA_SCOPE, 'number'),
      },
    },
    {
      fieldName: 'dataScopeDeptIds',
      label: '部门范围',
      component: 'Input',
      formItemClass: 'items-start',
      dependencies: {
        triggerFields: ['dataScope'],
        show: (values) => {
          return values.dataScope === SystemDataScopeEnum.DEPT_CUSTOM
        },
      },
    },
  ]
}

/** 分配菜单的表单 */
export function useAssignMenuFormSchema(): VbenFormSchema[] {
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
      label: '角色名称',
      component: 'Input',
      componentProps: {
        disabled: true,
      },
    },
    {
      fieldName: 'code',
      label: '角色标识',
      component: 'Input',
      componentProps: {
        disabled: true,
      },
    },
    {
      fieldName: 'menuIds',
      label: '菜单权限',
      component: 'Input',
      formItemClass: 'items-start',
    },
  ]
}
