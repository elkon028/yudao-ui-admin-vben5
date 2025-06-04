import type { ActionClickEvent, VxeTableGridOptions } from '#/adapter/vxe-table'
import type { SystemOperateLog } from '#/api'

import { SystemUserApi } from '#/api'

/** 列表的搜索表单 */
export function useMainSearchSchema() {
  return [
    { label: '业务编号', field: 'bizId', type: 'Input' },
    {
      label: '操作人',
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
    { label: '操作模块', field: 'type', type: 'Input' },
    { label: '操作名', field: 'subType', type: 'Input' },
    { label: '操作内容', field: 'action', type: 'Input' },
    { label: '操作时间', field: 'createTime', type: 'DatePicker', props: { type: 'daterange' } },
  ]
}

/** 列表的字段 */
export function useMainGridColumns<T = SystemOperateLog.OperateLog>(
  onActionClick: ActionClickEvent<T>,
): VxeTableGridOptions['columns'] {
  return [
    {
      field: 'id',
      title: '日志编号',
      align: 'center',
      minWidth: 100,
    },
    {
      field: 'userName',
      title: '操作人',
      minWidth: 120,
    },
    {
      field: 'type',
      title: '操作模块',
      minWidth: 120,
    },
    {
      field: 'subType',
      title: '操作名',
      minWidth: 160,
    },
    {
      field: 'action',
      title: '操作内容',
      minWidth: 200,
    },
    {
      field: 'createTime',
      title: '操作时间',
      minWidth: 180,
      formatter: 'formatDateTime',
    },
    {
      field: 'bizId',
      title: '业务编号',
      minWidth: 120,
    },
    {
      field: 'userIp',
      title: '操作IP',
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
            text: '详情',
            type: 'primary',
            access: ['system:operate-log:query'],
          },
        ],
      },
    },
  ]
}
