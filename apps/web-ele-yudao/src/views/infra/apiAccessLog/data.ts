import type { ActionClickEvent, VxeTableGridOptions } from '#/adapter/vxe-table'
import type { InfraApiAccessLog } from '#/api'

import { DICT_TYPE, getDictOptions } from '#/utils'

/** 列表的搜索表单 */
export const useMainSearchSchema = () => [
  { label: '请求地址', field: 'requestUrl', type: 'Input' },
  { label: '执行时长', field: 'duration', type: 'Input', placeholder: '执行时长大于多少毫秒' },
  {
    label: '结果码',
    field: 'resultCode',
    type: 'Select',
    options: [
      { value: 0, label: '成功' },
      { value: 1, label: '失败' },
    ],
  },
  { label: '请求时间', field: 'beginTime', type: 'DatePicker', props: { type: 'daterange' } },
  { label: '用户编号', field: 'userId', type: 'Input' },
  { label: '用户类型', field: 'userType', type: 'Select', options: getDictOptions(DICT_TYPE.USER_TYPE, 'number') },
  { label: '应用名', field: 'applicationName', type: 'Input' },
]

/** 列表的字段 */
export function useMainGridColumns<T = InfraApiAccessLog.ApiAccessLog>(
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
      field: 'userId',
      title: '用户编号',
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
      field: 'applicationName',
      align: 'center',
      title: '应用名',
      minWidth: 150,
    },
    {
      field: 'operateType',
      title: '操作类型',
      align: 'center',
      minWidth: 120,
      cellRender: {
        name: 'CellDict',
        props: { type: DICT_TYPE.INFRA_OPERATE_TYPE },
      },
    },
    {
      field: 'requestMethod',
      title: '请求方法',
      align: 'center',
      minWidth: 80,
    },
    {
      field: 'requestUrl',
      title: '请求地址',
      minWidth: 300,
    },
    {
      field: 'beginTime',
      title: '请求时间',
      minWidth: 180,
      formatter: 'formatDateTime',
    },
    {
      field: 'duration',
      title: '执行时长',
      align: 'center',
      minWidth: 120,
      formatter: ({ row }) => `${row.duration} ms`,
    },
    {
      field: 'resultCode',
      title: '操作结果',
      align: 'center',
      minWidth: 150,
      formatter: ({ row }) => {
        return row.resultCode === 0 ? '成功' : `失败(${row.resultMsg})`
      },
    },
    {
      field: 'operateModule',
      title: '操作模块',
      minWidth: 150,
    },
    {
      field: 'operateName',
      title: '操作名',
      minWidth: 220,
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
            icon: 'carbon:document-view',
            access: ['infra:api-access-log:query'],
          },
        ],
      },
    },
  ]
}
