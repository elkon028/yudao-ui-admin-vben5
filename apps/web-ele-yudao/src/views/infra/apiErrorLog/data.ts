import type { ActionClickEvent, VxeTableGridOptions } from '#/adapter/vxe-table'
import type { InfraApiErrorLog } from '#/api/infra/api-error-log'

import { DICT_TYPE, getDictOptions, InfraApiErrorLogProcessStatusEnum } from '#/utils'

/** 列表的搜索表单 */
export const useMainSearchSchema = () => [
  {
    label: '处理状态',
    field: 'processStatus',
    type: 'Select',
    options: getDictOptions(DICT_TYPE.INFRA_API_ERROR_LOG_PROCESS_STATUS, 'number'),
  },
  { label: '异常时间', field: 'exceptionTime', type: 'DatePicker', props: { type: 'daterange' } },
  { label: '用户编号', field: 'userId', type: 'Input' },
  { label: '用户类型', field: 'userType', type: 'Select', options: getDictOptions(DICT_TYPE.USER_TYPE, 'number') },
  { label: '应用名', field: 'applicationName', type: 'Input' },
]

/** 列表的字段 */
export function useMainGridColumns<T = InfraApiErrorLog.ApiErrorLog>(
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
      title: '应用名',
      minWidth: 150,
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
      minWidth: 200,
    },
    {
      field: 'exceptionTime',
      title: '异常发生时间',
      minWidth: 150,
      formatter: 'formatDateTime',
    },
    {
      field: 'exceptionName',
      title: '异常名',
      minWidth: 180,
    },
    {
      field: 'processStatus',
      title: '处理状态',
      align: 'center',
      minWidth: 120,
      cellRender: {
        name: 'CellDict',
        props: { type: DICT_TYPE.INFRA_API_ERROR_LOG_PROCESS_STATUS },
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
            icon: 'carbon:document-view',
            access: ['infra:api-error-log:query'],
          },
          {
            code: 'done',
            text: '已处理',
            icon: 'carbon:checkmark-outline',
            disabled: ({ row }: any) => row.processStatus !== InfraApiErrorLogProcessStatusEnum.INIT,
            access: ['infra:api-error-log:update-status'],
          },
          {
            code: 'ignore',
            text: '已忽略',
            icon: 'codicon:sync-ignored',
            disabled: ({ row }: any) => row.processStatus !== InfraApiErrorLogProcessStatusEnum.INIT,
            access: ['infra:api-error-log:update-status'],
          },
        ],
      },
    },
  ]
}
