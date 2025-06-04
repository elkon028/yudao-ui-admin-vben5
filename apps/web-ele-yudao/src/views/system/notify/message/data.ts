import type { ActionClickEvent, VxeTableGridOptions } from '#/adapter/vxe-table'
import type { SystemNotifyMessage } from '#/api'

import { SystemUserApi } from '#/api'
import { DICT_TYPE, getDictOptions } from '#/utils'

/** 列表的搜索表单 */
export function useMainSearchSchema() {
  return [
    {
      label: '用户编号',
      field: 'userId',
      type: 'Select',
      placeholder: '输入关键字以搜索操作人',
      attrs: {
        api: async (query: string) => {
          if (!query) return []
          const { list } = await SystemUserApi.getUserPage({ username: query } as any)
          return list.map((item) => ({ label: item.nickname, value: item.id }))
        },
      },
    },
    { label: '用户类型', field: 'userType', type: 'Select', options: getDictOptions(DICT_TYPE.USER_TYPE, 'number') },
    { label: '模板编码', field: 'templateCode', type: 'Input' },
    {
      label: '模版类型',
      field: 'templateType',
      type: 'Select',
      options: getDictOptions(DICT_TYPE.SYSTEM_NOTIFY_TEMPLATE_TYPE, 'number'),
    },
    { label: '创建时间', field: 'createTime', type: 'DatePicker', props: { type: 'daterange' } },
  ]
}

/** 列表的字段 */
export function useMainGridColumns<T = SystemNotifyMessage.NotifyMessage>(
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
      field: 'userType',
      title: '用户类型',
      align: 'center',
      minWidth: 120,
      cellRender: {
        name: 'CellDict',
        props: { type: DICT_TYPE.USER_TYPE },
      },
    },
    {
      field: 'userId',
      title: '用户编号',
      align: 'center',
      minWidth: 100,
    },
    {
      field: 'templateCode',
      title: '模板编码',
      minWidth: 120,
    },
    {
      field: 'templateNickname',
      title: '发送人名称',
      minWidth: 180,
    },
    {
      field: 'templateContent',
      title: '模版内容',
      minWidth: 200,
    },
    {
      field: 'templateParams',
      title: '模版参数',
      minWidth: 180,
      formatter: ({ cellValue }) => {
        try {
          return JSON.stringify(cellValue)
        } catch {
          return ''
        }
      },
    },
    {
      field: 'templateType',
      title: '模版类型',
      align: 'center',
      minWidth: 120,
      cellRender: {
        name: 'CellDict',
        props: { type: DICT_TYPE.SYSTEM_NOTIFY_TEMPLATE_TYPE },
      },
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
            code: 'detail',
            text: '详情',
            access: ['system:notify-message:query'],
          },
        ],
      },
    },
  ]
}
