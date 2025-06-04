import type { ActionClickEvent, VxeTableGridOptions } from '#/adapter/vxe-table'
import type { SystemOperateLog } from '#/api'

import { SystemSmsChannelApi } from '#/api'
import { DICT_TYPE, getDictOptions } from '#/utils'

/** 列表的搜索表单 */
export function useMainSearchSchema() {
  return [
    { label: '手机号', field: 'mobile', type: 'Input' },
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
    { label: '模板编号', field: 'templateId', type: 'Input' },
    {
      label: '发送状态',
      field: 'sendStatus',
      type: 'Select',
      options: getDictOptions(DICT_TYPE.SYSTEM_SMS_SEND_STATUS, 'number'),
    },
    {
      label: '接收状态',
      field: 'receiveStatus',
      type: 'Select',
      options: getDictOptions(DICT_TYPE.SYSTEM_SMS_RECEIVE_STATUS, 'number'),
    },
    { label: '发送时间', field: 'sendTime', type: 'DatePicker', props: { type: 'daterange' } },
    { label: '接收时间', field: 'receiveTime', type: 'DatePicker', props: { type: 'daterange' } },
  ]
}

/** 列表的字段 */
export function useMainGridColumns<T = SystemOperateLog.OperateLog>(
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
      field: 'createTime',
      title: '创建时间',
      minWidth: 180,
      formatter: 'formatDateTime',
    },
    {
      field: 'mobile',
      title: '手机号',
      minWidth: 120,
    },
    {
      field: 'templateContent',
      title: '短信内容',
      minWidth: 300,
    },
    {
      field: 'sendStatus',
      title: '发送状态',
      align: 'center',
      minWidth: 120,
      cellRender: {
        name: 'CellDict',
        props: { type: DICT_TYPE.SYSTEM_SMS_SEND_STATUS },
      },
    },
    {
      field: 'sendTime',
      title: '发送时间',
      minWidth: 180,
      formatter: 'formatDateTime',
    },
    {
      field: 'receiveStatus',
      title: '接收状态',
      align: 'center',
      minWidth: 120,
      cellRender: {
        name: 'CellDict',
        props: { type: DICT_TYPE.SYSTEM_SMS_RECEIVE_STATUS },
      },
    },
    {
      field: 'receiveTime',
      title: '接收时间',
      minWidth: 180,
      formatter: 'formatDateTime',
    },
    {
      field: 'channelCode',
      title: '短信渠道',
      align: 'center',
      minWidth: 120,
      cellRender: {
        name: 'CellDict',
        props: { type: DICT_TYPE.SYSTEM_SMS_CHANNEL_CODE },
      },
    },
    {
      field: 'templateId',
      title: '模板编号',
      align: 'center',
      minWidth: 100,
    },
    {
      field: 'templateType',
      title: '短信类型',
      align: 'center',
      minWidth: 100,
      cellRender: {
        name: 'CellDict',
        props: { type: DICT_TYPE.SYSTEM_SMS_TEMPLATE_TYPE },
      },
    },
    {
      title: '操作',
      cellRender: {
        attrs: { click: onActionClick },
        name: 'CellAction',
        options: [
          {
            code: 'detail',
            text: '详情',
            type: 'primary',
            access: ['system:sms-log:query'],
          },
        ],
      },
    },
  ]
}
