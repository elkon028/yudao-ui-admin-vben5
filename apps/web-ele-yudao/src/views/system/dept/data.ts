import type { VbenFormSchema } from '#/adapter/form'
import type { ActionClickEvent, VxeTableGridOptions } from '#/adapter/vxe-table'
import type { SystemUser } from '#/api'

import { z } from '#/adapter/form'
import { SystemDeptApi, SystemUserApi } from '#/api'
import { arrayToTree, CommonStatusEnum, DICT_TYPE, getDictOptions } from '#/utils'

export const formColumns = [
  { label: '部门名称', field: 'name', type: 'Input' },
  { label: '创建时间', field: 'createTime', type: 'DatePicker', props: { type: 'daterange' } },
]

export const gridColumns = (onActionClick: ActionClickEvent): VxeTableGridOptions['columns'] => [
  { title: '部门编号', field: 'id', align: 'center', width: 100 },
  { title: '部门名称', field: 'name', treeNode: true },
  { title: '负责人', field: 'leaderUser' },
  { title: '部门电话', field: 'phone' },
  { title: '部门邮箱', field: 'email' },
  { title: '排序值', field: 'sort', align: 'center', width: 80 },
  {
    title: '状态',
    field: 'status',
    align: 'center',
    width: 120,
    cellRender: { name: 'CellDict', props: { type: DICT_TYPE.COMMON_STATUS } },
  },
  { title: '创建时间', field: 'createTime', formatter: 'formatDateTime', width: 160 },
  {
    title: '操作',
    width: 220,
    cellRender: {
      name: 'CellAction',
      attrs: { click: onActionClick, showCount: 3 },
      options: [
        {
          text: '新增下级',
          code: 'append',
          type: 'primary',
          icon: 'carbon:category-new',
          access: ['system:dept:create'],
        },
        { text: '编辑', code: 'edit', access: ['system:dept:update'] },
        { text: '删除', code: 'delete', access: ['system:dept:delete'] },
      ],
    },
  },
]

/** 新增/修改的表单 */
export function useFormSchema(): VbenFormSchema[] {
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
      fieldName: 'parentId',
      label: '上级部门',
      component: 'ApiTreeSelect',
      componentProps: {
        api: async () => {
          const data = await SystemDeptApi.getDeptList()
          data.unshift({ id: 0, name: '顶级部门' })
          return arrayToTree(data)
        },
        labelField: 'name',
        valueField: 'id',
        childrenField: 'children',
        placeholder: '请选择上级部门',
        defaultExpandAll: true,
        checkStrictly: true,
      },
      rules: 'selectRequired',
    },
    {
      fieldName: 'name',
      label: '部门名称',
      component: 'Input',
      componentProps: {
        maxlength: 20,
        showWordLimit: true,
        placeholder: '请输入部门名称',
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
      rules: 'required',
    },
    {
      fieldName: 'leaderUserId',
      label: '负责人',
      component: 'ApiSelect',
      componentProps: {
        api: async () => {
          const data = await SystemUserApi.getSimpleUserList()
          data.unshift({ id: 0, nickname: '-- 不设置 --' } as SystemUser.User)
          return data
        },
        clearable: false,
        valueField: 'id',
        labelField: 'nickname',
        placeholder: '请选择负责人',
      },
      rules: z.number().default(0),
    },
    {
      fieldName: 'phone',
      label: '部门电话',
      component: 'Input',
      componentProps: {
        maxlength: 11,
        showWordLimit: true,
        placeholder: '请输入部门电话',
      },
      rules: 'mobile',
    },
    {
      fieldName: 'email',
      label: '部门邮箱',
      component: 'Input',
      componentProps: {
        maxlength: 50,
        showWordLimit: true,
        placeholder: '请输入邮箱',
      },
      rules: z.string().email('邮箱格式不正确').or(z.literal('')).optional(),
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
  ]
}
