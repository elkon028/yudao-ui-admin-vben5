import type { VbenFormSchema } from '#/adapter/form'
import type { ActionClickEvent, VxeTableGridOptions } from '#/adapter/vxe-table'
import type { SystemMailTemplate } from '#/api'

import { z } from '#/adapter/form'
import { SystemMailAccountApi } from '#/api'
import { CommonStatusEnum, DICT_TYPE, getDictOptions } from '#/utils'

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
      label: '模板名称',
      component: 'Input',
      componentProps: {
        maxlength: 20,
        placeholder: '请输入模板名称',
      },
      rules: 'required',
    },
    {
      fieldName: 'code',
      label: '模板编码',
      component: 'Input',
      componentProps: {
        maxlength: 20,
        placeholder: '请输入模板编码',
      },
      rules: 'required',
    },
    {
      fieldName: 'accountId',
      label: '邮箱账号',
      component: 'ApiSelect',
      componentProps: {
        api: async () => await SystemMailAccountApi.getSimpleMailAccountList(),
        labelField: 'mail',
        valueField: 'id',
        placeholder: '请选择邮箱账号',
      },
      rules: 'required',
    },
    {
      fieldName: 'nickname',
      label: '发送人名称',
      component: 'Input',
      componentProps: {
        maxlength: 20,
        placeholder: '请输入发送人名称',
      },
    },
    {
      fieldName: 'title',
      label: '模板标题',
      component: 'Input',
      componentProps: {
        maxlength: 30,
        placeholder: '请输入模板标题',
      },
      rules: 'required',
    },
    {
      fieldName: 'content',
      label: '模板内容',
      component: 'Input',
      componentProps: {
        rows: 5,
        maxlength: 500,
        type: 'textarea',
        placeholder: '请输入模板内容',
      },
      rules: 'required',
    },
    {
      fieldName: 'status',
      label: '开启状态',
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
        placeholder: '请输入备注',
      },
    },
  ]
}

/** 发送邮件表单 */
export function useSendMailFormSchema(): VbenFormSchema[] {
  return [
    {
      fieldName: 'templateParams',
      label: '模板参数',
      component: 'Input',
      dependencies: {
        triggerFields: [''],
        show: () => false,
      },
    },
    {
      fieldName: 'content',
      label: '模板内容',
      component: 'Input',
      componentProps: {
        rows: 5,
        type: 'textarea',
        disabled: true,
      },
    },
    {
      fieldName: 'mail',
      label: '收件邮箱',
      component: 'Input',
      componentProps: {
        placeholder: '请输入收件邮箱',
      },
      rules: z.string().email('请输入正确的邮箱'),
    },
  ]
}

/** 列表的搜索表单 */
export function useMainSearchSchema() {
  return [
    { label: '模板编码', field: 'code', type: 'Input' },
    { label: '模板名称', field: 'code', type: 'Input' },
    {
      label: '开启状态',
      field: 'status',
      type: 'Select',
      options: getDictOptions(DICT_TYPE.COMMON_STATUS, 'number'),
    },
    {
      label: '邮箱账号',
      field: 'accountId',
      type: 'Select',
      placeholder: '输入关键字以搜索邮箱账号',
      attrs: {
        api: async (query: string) => {
          if (!query) return []
          const { list } = await SystemMailAccountApi.getMailAccountPage({ email: query } as any)
          return list.map((item) => ({ label: item.mail, value: item.id }))
        },
      },
    },
    { label: '创建时间', field: 'createTime', type: 'DatePicker', props: { type: 'daterange' } },
  ]
}

/** 列表的字段 */
export function useMainGridColumns<T = SystemMailTemplate.MailTemplate>(
  onActionClick: ActionClickEvent<T>,
): VxeTableGridOptions['columns'] {
  return [
    {
      field: 'id',
      title: '编号',
      align: 'center',
      minWidth: 100,
    },
    {
      field: 'code',
      title: '模板编码',
      minWidth: 120,
    },
    {
      field: 'name',
      title: '模板名称',
      minWidth: 120,
    },
    {
      field: 'title',
      title: '模板标题',
      minWidth: 120,
    },
    {
      field: 'accountId',
      title: '邮箱账号',
      minWidth: 120,
    },
    {
      field: 'nickname',
      title: '发送人名称',
      minWidth: 120,
    },
    {
      field: 'status',
      title: '开启状态',
      align: 'center',
      minWidth: 100,
      cellRender: {
        name: 'CellDict',
        props: { type: DICT_TYPE.COMMON_STATUS },
      },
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
            access: ['system:mail-template:update'],
          },
          {
            code: 'delete',
            access: ['system:mail-template:delete'],
          },
          {
            code: 'send',
            text: '测试',
            icon: 'carbon:send',
            access: ['system:mail-template:send-mail'],
          },
        ],
      },
    },
  ]
}
