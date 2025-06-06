import type { VbenFormSchema } from '#/adapter/form'
import type { ActionClickEvent, VxeTableGridOptions } from '#/adapter/vxe-table'
import type { SystemSmsChannel } from '#/api'

import { z } from '#/adapter/form'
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
      fieldName: 'signature',
      label: '短信签名',
      component: 'Input',
      componentProps: {
        maxlength: 20,
        placeholder: '请输入短信签名',
      },
      rules: 'required',
    },
    {
      fieldName: 'code',
      label: '渠道编码',
      component: 'Select',
      componentProps: {
        options: getDictOptions(DICT_TYPE.SYSTEM_SMS_CHANNEL_CODE, 'string'),
        placeholder: '请选择短信渠道',
      },
      rules: 'required',
    },
    {
      fieldName: 'status',
      label: '启用状态',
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
    {
      fieldName: 'apiKey',
      label: '短信 apiKey',
      component: 'Input',
      componentProps: {
        maxlength: 100,
        placeholder: '请输入短信 apikey',
      },
      rules: 'required',
    },
    {
      fieldName: 'apiSecret',
      label: '短信 apiSecret',
      component: 'Input',
      componentProps: {
        maxlength: 100,
        placeholder: '请输入短信 apiSecret',
      },
    },
    {
      fieldName: 'callbackUrl',
      label: '短信发送回调 URL',
      component: 'Input',
      componentProps: {
        maxlength: 100,
        placeholder: '请输入短信发送回调 URL',
      },
    },
  ]
}

/** 列表的搜索表单 */
export function useMainSearchSchema() {
  return [
    { label: '短信签名', field: 'signature', type: 'Input' },
    {
      label: '渠道编码',
      field: 'code',
      type: 'Select',
      options: getDictOptions(DICT_TYPE.SYSTEM_SMS_CHANNEL_CODE, 'string'),
    },
    {
      label: '启用状态',
      field: 'status',
      type: 'Select',
      options: getDictOptions(DICT_TYPE.COMMON_STATUS, 'number'),
    },
    { label: '创建时间', field: 'createTime', type: 'DatePicker', props: { type: 'daterange' } },
  ]
}

/** 列表的字段 */
export function useMainGridColumns<T = SystemSmsChannel.SmsChannel>(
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
      field: 'signature',
      title: '短信签名',
      minWidth: 120,
    },
    {
      field: 'code',
      title: '渠道编码',
      align: 'center',
      minWidth: 120,
      cellRender: {
        name: 'CellDict',
        props: { type: DICT_TYPE.SYSTEM_SMS_CHANNEL_CODE },
      },
    },
    {
      field: 'status',
      title: '启用状态',
      align: 'center',
      minWidth: 100,
      cellRender: {
        name: 'CellDict',
        props: { type: DICT_TYPE.COMMON_STATUS },
      },
    },
    {
      field: 'apiKey',
      title: 'apiKey',
      minWidth: 180,
    },
    {
      field: 'apiSecret',
      title: 'apiSecret',
      minWidth: 180,
    },
    {
      field: 'callbackUrl',
      title: '回调URL',
      minWidth: 180,
    },
    {
      field: 'remark',
      title: '备注',
      minWidth: 180,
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
            access: ['system:sms-channel:update'],
          },
          {
            code: 'delete',
            access: ['system:sms-channel:delete'],
          },
        ],
      },
    },
  ]
}
