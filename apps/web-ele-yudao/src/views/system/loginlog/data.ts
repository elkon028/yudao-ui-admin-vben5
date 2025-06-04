import type { ActionClickEvent, VxeTableGridOptions } from '#/adapter/vxe-table'
import type { SystemLoginLog } from '#/api'

import { DICT_TYPE } from '#/utils'

/** 列表的搜索表单 */
export function useMainSearchSchema() {
  return [
    { label: '用户名称', field: 'username', type: 'Input' },
    { label: '登录地址', field: 'userIp', type: 'Input' },
    { label: '登录时间', field: 'createTime', type: 'DatePicker', props: { type: 'daterange' } },
  ]
}

/** 列表的字段 */
export function useMainGridColumns<T = SystemLoginLog.LoginLog>(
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
      field: 'logType',
      title: '操作类型',
      align: 'center',
      minWidth: 120,
      cellRender: {
        name: 'CellDict',
        props: { type: DICT_TYPE.SYSTEM_LOGIN_TYPE },
      },
    },
    {
      field: 'username',
      title: '用户名称',
      minWidth: 180,
    },
    {
      field: 'userIp',
      title: '登录地址',
      minWidth: 180,
    },
    {
      field: 'userAgent',
      title: '浏览器',
      minWidth: 200,
    },
    {
      field: 'result',
      title: '登录结果',
      align: 'center',
      minWidth: 120,
      cellRender: {
        name: 'CellDict',
        props: { type: DICT_TYPE.SYSTEM_LOGIN_RESULT },
      },
    },
    {
      field: 'createTime',
      title: '登录日期',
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
            type: 'primary',
            access: ['system:login-log:query'],
          },
        ],
      },
    },
  ]
}
