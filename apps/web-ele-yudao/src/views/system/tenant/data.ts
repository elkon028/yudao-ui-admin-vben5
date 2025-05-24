import type { VbenFormSchema } from '#/adapter/form'
import type { ActionClickEvent, VxeTableGridOptions } from '#/adapter/vxe-table'

import { z } from '#/adapter/form'
import { SystemTenantPackageApi } from '#/api'
import { CommonStatusEnum, DICT_TYPE, getDictOptions, getIntDictOptions } from '#/utils'

export const formColumns = [
  { label: '租户名称', field: 'name', type: 'Input' },
  { label: '联系人名', field: 'contactName', type: 'Input' },
  { label: '联系手机', field: 'contactMobile', type: 'Input' },
  { label: '租户状态', field: 'status', type: 'Select', options: getIntDictOptions(DICT_TYPE.COMMON_STATUS) },
  { label: '创建时间', field: 'createTime', type: 'DatePicker', props: { type: 'daterange' } },
]

export const gridColumns = (onActionClick: ActionClickEvent): VxeTableGridOptions['columns'] => [
  { title: '租户编号', field: 'id', align: 'center' },
  { title: '租户名称', field: 'name' },
  { title: '租户套餐', field: 'packageId', align: 'center', slots: { default: 'package' } },
  { title: '联系人', field: 'contactName', align: 'center' },
  { title: '联系手机', field: 'contactMobile', align: 'center' },
  {
    title: '账号额度',
    field: 'accountCount',
    align: 'center',
    className: 'text-red-500',
    formatter: ({ cellValue }: { cellValue: number }) => {
      return `¥${cellValue}`
    },
  },
  { title: '绑定域名', field: 'website' },
  {
    title: '租户状态',
    field: 'status',
    align: 'center',
    cellRender: { name: 'CellDict', props: { type: DICT_TYPE.COMMON_STATUS } },
  },
  { title: '过期时间', field: 'expireTime', formatter: 'formatDateTime' },
  { title: '创建时间', field: 'createTime', formatter: 'formatDateTime' },
  {
    title: '操作',
    cellRender: {
      name: 'CellAction',
      attrs: { click: onActionClick },
      options: [
        { text: '编辑', code: 'edit', access: ['system:tenant:update'] },
        { text: '删除', code: 'delete', access: ['system:tenant:delete'] },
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
      label: '租户名',
      fieldName: 'name',
      component: 'Input',
      componentProps: {
        maxlength: 20,
        showWordLimit: true,
      },
      dependencies: {
        disabled: (values) => values.packageId === 0,
        triggerFields: ['packageId'],
      },
      rules: 'required',
    },
    {
      fieldName: 'packageId',
      label: '租户套餐',
      component: 'ApiSelect',
      componentProps: {
        api: async () => {
          const data = await SystemTenantPackageApi.getTenantPackageList()
          return [{ id: 0, name: '系统套餐', disabled: true }, ...data]
        },
        labelField: 'name',
        valueField: 'id',
        placeholder: '请选择租户套餐',
      },
      dependencies: {
        disabled: (values) => values.packageId === 0,
        triggerFields: ['packageId'],
      },
      rules: 'selectRequired',
    },
    {
      label: '联系人',
      fieldName: 'contactName',
      component: 'Input',
      componentProps: {
        maxlength: 20,
        showWordLimit: true,
      },
      dependencies: {
        disabled: (values) => values.packageId === 0,
        triggerFields: ['packageId'],
      },
      rules: 'required',
    },
    {
      label: '联系手机',
      fieldName: 'contactMobile',
      component: 'Input',
      componentProps: {
        maxlength: 11,
        showWordLimit: true,
      },
      dependencies: {
        disabled: (values) => values.packageId === 0,
        triggerFields: ['packageId'],
      },
    },
    {
      label: '用户名称',
      fieldName: 'username',
      component: 'Input',
      componentProps: {
        maxlength: 20,
        showWordLimit: true,
        placeholder: '请输入用户名称',
      },
      dependencies: {
        show: (values) => !values.id,
        disabled: (values) => values.packageId === 0,
        triggerFields: ['id', 'packageId'],
      },
      rules: 'required',
    },
    {
      label: '用户密码',
      fieldName: 'password',
      component: 'InputPassword',
      componentProps: {
        maxlength: 20,
        passwordStrength: true,
        placeholder: '请输入用户密码',
        autocomplete: 'new-password',
      },
      dependencies: {
        show: (values) => !values.id,
        disabled: (values) => values.packageId === 0,
        rules() {
          return z
            .string({ message: '请输入新密码' })
            .min(5, '密码长度不能少于 5 个字符')
            .max(20, '密码长度不能超过 20 个字符')
        },
        triggerFields: ['id', 'packageId'],
      },
      rules: 'required',
    },
    {
      label: '账号额度',
      fieldName: 'accountCount',
      component: 'InputNumber',
      componentProps: { min: 1 },
      dependencies: {
        disabled: (values) => values.packageId === 0,
        triggerFields: ['packageId'],
      },
      rules: z.number().min(1, '请输入大于等于1的数字').default(1),
    },
    {
      label: '过期时间',
      fieldName: 'expireTime',
      component: 'DatePicker',
      componentProps: {
        type: 'date',
        valueFormat: 'x',
        placeholder: '请选择过期时间',
      },
      dependencies: {
        disabled: (values) => values.packageId === 0,
        triggerFields: ['packageId'],
      },
      rules: 'required',
    },
    {
      label: '绑定域名',
      fieldName: 'website',
      component: 'Input',
      componentProps: {
        maxlength: 50,
        showWordLimit: true,
        placeholder: '请输入绑定域名',
      },
      dependencies: {
        disabled: (values) => values.packageId === 0,
        triggerFields: ['packageId'],
      },
    },
    {
      fieldName: 'status',
      label: '租户状态',
      component: 'RadioGroup',
      componentProps: {
        options: getDictOptions(DICT_TYPE.COMMON_STATUS, 'number'),
      },
      dependencies: {
        disabled: (values) => values.packageId === 0,
        triggerFields: ['packageId'],
      },
      rules: z.number().default(CommonStatusEnum.ENABLE),
    },
  ]
}
