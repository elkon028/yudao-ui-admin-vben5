import type { VbenFormSchema } from '#/adapter/form'
import type { ActionClickEvent, VxeTableGridOptions } from '#/adapter/vxe-table'
import type { SystemSmsTemplate } from '#/api'

import { z } from '#/adapter/form'
import { SystemSmsChannelApi } from '#/api'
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
      fieldName: 'type',
      label: '短信类型',
      component: 'Select',
      componentProps: {
        options: getDictOptions(DICT_TYPE.SYSTEM_SMS_TEMPLATE_TYPE, 'number'),
        placeholder: '请选择短信类型',
      },
      rules: 'required',
    },
    {
      fieldName: 'name',
      label: '模板名称',
      component: 'Input',
      componentProps: {
        maxlength: 30,
        placeholder: '请输入模板名称',
      },
      rules: 'required',
    },
    {
      fieldName: 'code',
      label: '模板编码',
      component: 'Input',
      componentProps: {
        maxlength: 50,
        placeholder: '请输入模板编码',
      },
      rules: 'required',
    },
    {
      fieldName: 'channelId',
      label: '短信渠道',
      component: 'ApiSelect',
      componentProps: {
        api: async () => await SystemSmsChannelApi.getSimpleSmsChannelList(),
        labelField: 'signature',
        valueField: 'id',
        placeholder: '请选择短信渠道',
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
      fieldName: 'apiTemplateId',
      label: '短信API模板编号',
      component: 'Input',
      componentProps: {
        maxlength: 30,
        placeholder: '请输入短信 API 的模板编号',
      },
      rules: 'required',
    },
    {
      fieldName: 'remark',
      label: '备注',
      component: 'Input',
      componentProps: {
        type: 'textarea',
        maxlength: 20,
        placeholder: '请输入备注',
      },
    },
  ]
}

/** 列表的搜索表单 */
export function useMainSearchSchema() {
  return [
    {
      label: '短信类型',
      field: 'type',
      type: 'Select',
      options: getDictOptions(DICT_TYPE.SYSTEM_SMS_TEMPLATE_TYPE, 'number'),
    },
    {
      label: '开启状态',
      field: 'status',
      type: 'Select',
      options: getDictOptions(DICT_TYPE.COMMON_STATUS, 'number'),
    },
    { label: '模板编码', field: 'code', type: 'Input' },
    { label: '模板名称', field: 'name', type: 'Input' },
    {
      label: '短信渠道',
      field: 'channelId',
      type: 'ApiSelect',
      attrs: {
        api: async () => {
          const data = await SystemSmsChannelApi.getSimpleSmsChannelList()
          return data.map((item) => ({ label: item.signature, value: item.id }))
        },
      },
    },
    { label: '创建时间', field: 'createTime', type: 'DatePicker', props: { type: 'daterange' } },
  ]
}

/** 发送短信表单 */
export function useSendSmsFormSchema(): VbenFormSchema[] {
  return [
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
      fieldName: 'mobile',
      label: '手机号码',
      component: 'Input',
      componentProps: {
        maxlength: 11,
        placeholder: '请输入手机号码',
      },
      rules: 'required',
    },
    {
      fieldName: 'templateParams',
      label: '模板参数',
      component: 'Input',
      dependencies: {
        triggerFields: [''],
        show: () => false,
      },
    },
  ]
}

/** 列表的字段 */
export function useMainGridColumns<T = SystemSmsTemplate.SmsTemplate>(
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
      field: 'type',
      title: '短信类型',
      align: 'center',
      minWidth: 120,
      cellRender: {
        name: 'CellDict',
        props: { type: DICT_TYPE.SYSTEM_SMS_TEMPLATE_TYPE },
      },
    },
    {
      field: 'name',
      title: '模板名称',
      minWidth: 120,
    },
    {
      field: 'code',
      title: '模板编码',
      align: 'center',
      minWidth: 120,
    },
    {
      field: 'content',
      title: '模板内容',
      minWidth: 200,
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
      field: 'remark',
      title: '备注',
      minWidth: 120,
    },
    {
      field: 'apiTemplateId',
      title: '短信 API 的模板编号',
      minWidth: 180,
    },
    {
      field: 'channelCode',
      title: '短信渠道',
      align: 'center',
      minWidth: 100,
      cellRender: {
        name: 'CellDict',
        props: { type: DICT_TYPE.SYSTEM_SMS_CHANNEL_CODE },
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
            access: ['system:sms-template:update'],
          },
          {
            code: 'delete',
            access: ['system:sms-template:delete'],
          },
          {
            code: 'send',
            text: '发送短信',
            icon: 'carbon:send',
            access: ['system:sms-template:send-sms'],
          },
        ],
      },
    },
  ]
}
