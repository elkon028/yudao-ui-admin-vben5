import type { ActionClickEvent, VxeTableGridOptions } from '#/adapter/vxe-table'
import type { SystemMailLog } from '#/api'

import { SystemMailAccountApi } from '#/api'
import { DICT_TYPE, getDictOptions } from '#/utils'

/** 列表的搜索表单 */
export function useMainSearchSchema() {
  return [
    { label: '用户编号', field: 'userId', type: 'Input' },
    { label: '用户类型', field: 'userType', type: 'Select', options: getDictOptions(DICT_TYPE.USER_TYPE, 'number') },
    {
      label: '发送状态',
      field: 'sendStatus',
      type: 'Select',
      options: getDictOptions(DICT_TYPE.SYSTEM_MAIL_SEND_STATUS, 'number'),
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
    { label: '模板编号', field: 'templateId', type: 'Input' },
    { label: '发送时间', field: 'sendTime', type: 'DatePicker', props: { type: 'daterange' } },
  ]
}

/** 列表的字段 */
export function useMainGridColumns<T = SystemMailLog.MailLog>(
  onActionClick: ActionClickEvent<T>,
): VxeTableGridOptions['columns'] {
  return [
    {
      field: 'id',
      title: '编号',
      minWidth: 100,
    },
    {
      field: 'sendTime',
      title: '发送时间',
      minWidth: 180,
      formatter: 'formatDateTime',
    },
    {
      field: 'toMail',
      title: '收件邮箱',
      minWidth: 160,
    },
    {
      field: 'templateTitle',
      title: '邮件标题',
      minWidth: 120,
    },
    {
      field: 'templateContent',
      title: '邮件内容',
      minWidth: 300,
    },
    {
      field: 'fromMail',
      title: '发送邮箱',
      minWidth: 120,
    },
    {
      field: 'sendStatus',
      title: '发送状态',
      minWidth: 120,
      cellRender: {
        name: 'CellDict',
        props: { type: DICT_TYPE.SYSTEM_MAIL_SEND_STATUS },
      },
    },
    {
      field: 'templateCode',
      title: '模板编码',
      minWidth: 120,
    },
    {
      title: '操作',
      cellRender: {
        attrs: { click: onActionClick },
        name: 'CellAction',
        options: [
          {
            code: 'detail',
            text: '查看',
            access: ['system:mail-log:query'],
          },
        ],
      },
    },
  ]
}
