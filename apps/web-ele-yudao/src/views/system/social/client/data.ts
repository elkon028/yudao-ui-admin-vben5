import type { VbenFormSchema } from '#/adapter/form'
import type { ActionClickEvent, VxeTableGridOptions } from '#/adapter/vxe-table'

import { z } from '#/adapter/form'
import { CommonStatusEnum, DICT_TYPE, getDictOptions, SystemUserSocialTypeEnum } from '#/utils'

export const formColumns = [
  { label: '应用名', field: 'name', type: 'Input' },
  { label: '客户端编号', field: 'clientId', type: 'Input' },
  {
    label: '社交平台',
    field: 'socialType',
    type: 'Select',
    options: getDictOptions(DICT_TYPE.SYSTEM_SOCIAL_TYPE, 'number'),
  },
  {
    label: '用户类型',
    field: 'userType',
    type: 'Select',
    options: getDictOptions(DICT_TYPE.USER_TYPE, 'number'),
  },
  {
    label: '状态',
    field: 'status',
    type: 'Select',
    options: getDictOptions(DICT_TYPE.COMMON_STATUS, 'number'),
  },
  { label: '创建时间', field: 'createTime', type: 'DatePicker', props: { type: 'daterange' } },
]

/** 列表的字段 */
export const gridColumns = (onActionClick: ActionClickEvent): VxeTableGridOptions['columns'] => [
  {
    field: 'id',
    title: '平台编号',
    align: 'center',
  },
  {
    field: 'name',
    title: '应用名',
  },
  {
    field: 'socialType',
    title: '社交平台',
    align: 'center',
    cellRender: {
      name: 'CellDict',
      props: { type: DICT_TYPE.SYSTEM_SOCIAL_TYPE },
    },
  },
  {
    field: 'userType',
    title: '用户类型',
    align: 'center',
    cellRender: {
      name: 'CellDict',
      props: { type: DICT_TYPE.USER_TYPE },
    },
  },
  {
    field: 'clientId',
    title: '客户端编号',
  },
  {
    field: 'status',
    title: '状态',
    align: 'center',
    cellRender: {
      name: 'CellDict',
      props: { type: DICT_TYPE.COMMON_STATUS },
    },
  },
  {
    field: 'createTime',
    title: '创建时间',
    formatter: 'formatDateTime',
  },
  {
    title: '操作',
    cellRender: {
      name: 'CellAction',
      attrs: { click: onActionClick },
      options: [
        { text: '编辑', code: 'edit', access: ['system:social-client:update'] },
        { text: '删除', code: 'delete', access: ['system:social-client:delete'] },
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
      fieldName: 'name',
      label: '应用名',
      component: 'Input',
      componentProps: {
        placeholder: '请输入应用名',
      },
      rules: 'required',
    },
    {
      fieldName: 'socialType',
      label: '社交平台',
      component: 'Select',
      componentProps: {
        options: getDictOptions(DICT_TYPE.SYSTEM_SOCIAL_TYPE, 'number'),
        placeholder: '请选择社交平台',
      },
      rules: 'required',
    },
    {
      fieldName: 'userType',
      label: '用户类型',
      component: 'RadioGroup',
      componentProps: {
        options: getDictOptions(DICT_TYPE.USER_TYPE, 'number'),
      },
      rules: z.number().default(1),
    },
    {
      fieldName: 'clientId',
      label: '客户端编号',
      component: 'Input',
      componentProps: {
        placeholder: '请输入客户端编号，对应各平台的 appKey',
      },
      rules: 'required',
    },
    {
      fieldName: 'clientSecret',
      label: '平台密钥',
      component: 'Input',
      componentProps: {
        placeholder: '请输入平台密钥，对应各平台的 appSecret',
      },
      rules: 'required',
    },
    {
      fieldName: 'agentId',
      label: 'agentId',
      component: 'Input',
      componentProps: {
        placeholder: '授权方的网页应用 ID，有则填',
      },
      dependencies: {
        triggerFields: ['socialType'],
        show: (values) => values.socialType === SystemUserSocialTypeEnum.WECHAT_ENTERPRISE.type,
      },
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
