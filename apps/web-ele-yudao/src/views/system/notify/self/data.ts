import type { ActionClickEvent, VxeTableGridOptions } from '#/adapter/vxe-table'
import type { SystemNotifyMessage } from '#/api'

import { DICT_TYPE, getDictOptions } from '#/utils'

/** 列表的搜索表单 */
export function useMainSearchSchema() {
  return [
    {
      label: '是否已读',
      field: 'readStatus',
      type: 'Select',
      options: getDictOptions(DICT_TYPE.INFRA_BOOLEAN_STRING, 'boolean'),
    },
    { label: '发送时间', field: 'createTime', type: 'DatePicker', props: { type: 'daterange' } },
  ]
}

/** 列表的字段 */
export function useMainGridColumns<T = SystemNotifyMessage.NotifyMessage>(
  onActionClick: ActionClickEvent<T>,
): VxeTableGridOptions['columns'] {
  return [
    {
      title: '',
      width: 50,
      align: 'center',
      type: 'checkbox',
    },
    {
      field: 'templateNickname',
      title: '发送人',
      minWidth: 180,
    },
    {
      field: 'createTime',
      title: '发送时间',
      minWidth: 180,
      formatter: 'formatDateTime',
    },
    {
      field: 'templateType',
      title: '类型',
      align: 'center',
      minWidth: 120,
      cellRender: {
        name: 'CellDict',
        props: { type: DICT_TYPE.SYSTEM_NOTIFY_TEMPLATE_TYPE },
      },
    },
    {
      field: 'templateContent',
      title: '消息内容',
      minWidth: 300,
    },
    {
      field: 'readStatus',
      title: '是否已读',
      align: 'center',
      minWidth: 100,
      cellRender: {
        name: 'CellDict',
        props: { type: DICT_TYPE.INFRA_BOOLEAN_STRING },
      },
    },
    {
      field: 'readTime',
      title: '阅读时间',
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
            code: 'detail',
            text: '查看',
            type: 'primary',
          },
          {
            code: 'read',
            text: '已读',
            disabled: ({ row }: any) => row.readStatus,
          },
        ],
      },
    },
  ]
}
