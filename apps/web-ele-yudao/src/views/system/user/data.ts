import type { VbenFormSchema } from '#/adapter/form'
import type { ActionClickEvent, VxeTableGridOptions } from '#/adapter/vxe-table'
import type { SystemUser } from '#/api'

import { $t } from '@vben/locales'

import { z } from '#/adapter/form'
import { SystemDeptApi, SystemPostApi, SystemRoleApi } from '#/api'
import { arrayToTree, CommonStatusEnum, DICT_TYPE, getDictOptions } from '#/utils'

export const useMainSearchSchema = () => [
  { label: '用户名称', field: 'username', type: 'Input' },
  { label: '手机号码', field: 'mobile', type: 'Input' },
  { label: '状态', field: 'status', type: 'Select', options: getDictOptions(DICT_TYPE.COMMON_STATUS, 'number') },
  { label: '创建时间', field: 'createTime', type: 'DatePicker', props: { type: 'daterange' } },
]

export const useMainGridColumns = (
  onActionClick: ActionClickEvent,
  onStatusChange: (status: number, row: SystemUser.User) => Promise<boolean | number | undefined>,
): VxeTableGridOptions['columns'] => {
  return [
    { field: 'id', title: '用户编号', align: 'center' },
    { title: '用户名称', field: 'username' },
    { title: '用户昵称', field: 'nickname' },
    { title: '部门', field: 'deptName' },
    { title: '邮箱', field: 'email' },
    { title: '手机号', field: 'mobile' },
    {
      title: '状态',
      field: 'status',
      align: 'center',
      cellRender: {
        name: 'CellSwitch',
        attrs: {
          access: ['system:user:update'],
          beforeChange: onStatusChange,
        },
      },
    },
    { title: '创建时间', field: 'createTime', formatter: 'formatDateTime' },
    {
      title: '操作',
      width: 130,
      cellRender: {
        name: 'CellAction',
        attrs: { click: onActionClick },
        options: [
          { text: '编辑', code: 'edit', access: ['system:user:update'] },
          {
            text: '删除',
            code: 'delete',
            disabled: ({ row }: any) => {
              return row.id === 1 // 超级管理员不能删除
            },
            access: ['system:user:delete'],
          },
          {
            text: '重置密码',
            code: 'resetPassword',
            icon: 'ep:key',
            access: ['system:user:update-password'],
          },
          {
            text: '分配角色',
            code: 'assignRole',
            icon: 'ep:circle-check',
            access: ['system:permission:assign-user-role'],
          },
        ],
      },
    },
  ]
}

/** 新增/修改的表单 */
export const useMainFormSchema = (): VbenFormSchema[] => [
  {
    fieldName: 'id',
    component: 'Input',
    dependencies: {
      triggerFields: [''],
      show: () => false,
    },
  },
  {
    label: '用户名称',
    fieldName: 'username',
    component: 'Input',
    componentProps: {
      maxlength: 20,
      showWordLimit: true,
    },
    rules: 'required',
  },
  {
    label: '用户密码',
    fieldName: 'password',
    component: 'InputPassword',
    rules: 'required',
    componentProps: {
      maxlength: 20,
      showWordLimit: true,
      passwordStrength: true,
      autocomplete: 'new-password',
    },
    dependencies: {
      triggerFields: ['id'],
      show: (values) => !values.id,
    },
  },
  {
    label: '用户昵称',
    fieldName: 'nickname',
    component: 'Input',
    componentProps: {
      maxlength: 16,
      showWordLimit: true,
    },
    rules: 'required',
  },
  {
    fieldName: 'deptId',
    label: '归属部门',
    component: 'ApiTreeSelect',
    componentProps: {
      api: async () => {
        const data = await SystemDeptApi.getDeptList()
        return arrayToTree(data)
      },
      labelField: 'name',
      valueField: 'id',
      childrenField: 'children',
      placeholder: '请选择归属部门',
      defaultExpandAll: true,
    },
  },
  {
    fieldName: 'postIds',
    label: '岗位',
    component: 'ApiSelect',
    componentProps: {
      api: SystemPostApi.getSimplePostList,
      labelField: 'name',
      valueField: 'id',
      multiple: true,
      placeholder: '请选择岗位',
    },
  },
  {
    fieldName: 'email',
    label: '邮箱',
    component: 'Input',
    rules: z.string().email('邮箱格式不正确').or(z.literal('')).optional(),
  },
  {
    fieldName: 'mobile',
    label: '手机号码',
    component: 'Input',
    rules: 'mobile',
  },
  {
    fieldName: 'sex',
    label: '用户性别',
    component: 'RadioGroup',
    componentProps: {
      options: getDictOptions(DICT_TYPE.SYSTEM_USER_SEX, 'number'),
    },
    rules: z.number().default(1),
  },
  {
    fieldName: 'status',
    label: '用户状态',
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
      showWordLimit: true,
      maxlength: 60,
    },
  },
]

/** 重置密码的表单 */
export function useResetPasswordFormSchema(): VbenFormSchema[] {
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
      component: 'InputPassword',
      componentProps: {
        passwordStrength: true,
        placeholder: '请输入新密码',
        autocomplete: 'new-password',
      },
      dependencies: {
        rules(values) {
          return z
            .string({ message: '请输入新密码' })
            .min(5, '密码长度不能少于 5 个字符')
            .max(20, '密码长度不能超过 20 个字符')
            .refine((value) => value !== values.oldPassword, '新旧密码不能相同')
        },
        triggerFields: ['newPassword', 'oldPassword'],
      },
      fieldName: 'newPassword',
      label: '新密码',
      rules: 'required',
    },
    {
      component: 'InputPassword',
      componentProps: {
        passwordStrength: true,
        placeholder: $t('authentication.confirmPassword'),
        autocomplete: 'new-password',
      },
      dependencies: {
        rules(values) {
          return z
            .string({ message: '请输入确认密码' })
            .min(5, '密码长度不能少于 5 个字符')
            .max(20, '密码长度不能超过 20 个字符')
            .refine((value) => value === values.newPassword, '新密码和确认密码不一致')
        },
        triggerFields: ['newPassword', 'confirmPassword'],
      },
      fieldName: 'confirmPassword',
      label: '确认密码',
      rules: 'required',
    },
  ]
}

/** 分配角色的表单 */
export function useAssignRoleFormSchema(): VbenFormSchema[] {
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
      fieldName: 'username',
      label: '用户名称',
      component: 'Input',
      componentProps: {
        disabled: true,
      },
    },
    {
      label: '用户昵称',
      fieldName: 'nickname',
      component: 'Input',
      componentProps: {
        disabled: true,
      },
    },
    {
      label: '角色',
      fieldName: 'roleIds',
      component: 'ApiSelect',
      dependencies: {
        disabled(values) {
          return values.id === 1 // 超级管理员不能分配角色
        },
        triggerFields: ['id'],
      },
      componentProps: {
        api: SystemRoleApi.getSimpleRoleList,
        valueField: 'id',
        labelField: 'name',
        multiple: true,
        placeholder: '请选择角色',
      },
    },
  ]
}

/** 用户导入的表单 */
export function useImportFormSchema(): VbenFormSchema[] {
  return [
    {
      fieldName: 'file',
      label: '用户数据',
      component: 'Upload',
      rules: 'required',
      help: '仅允许导入 xls、xlsx 格式文件',
    },
    {
      fieldName: 'updateSupport',
      label: '是否覆盖',
      component: 'Switch',
      componentProps: {
        activeText: '是',
        inactiveText: '否',
        inlinePrompt: true,
      },
      rules: z.boolean().default(false),
      help: '是否更新已经存在的用户数据',
    },
  ]
}
