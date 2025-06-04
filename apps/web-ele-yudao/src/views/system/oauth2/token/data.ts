import type { ActionClickEvent, VxeTableGridOptions } from '#/adapter/vxe-table'
import type { SystemOAuth2Token } from '#/api'

import { DICT_TYPE, getDictOptions } from '#/utils'

/** 列表的搜索表单 */
export function useMainSearchSchema() {
  return [
    { label: '用户类型', field: 'userType', type: 'Select', options: getDictOptions(DICT_TYPE.USER_TYPE, 'number') },
    { label: '用户编号', field: 'userId', type: 'Input' },
    { label: '客户端编号', field: 'clientId', type: 'Input' },
  ]
}

/** 列表的字段 */
export function useMainGridColumns<T = SystemOAuth2Token.OAuth2Token>(
  onActionClick: ActionClickEvent<T>,
): VxeTableGridOptions['columns'] {
  return [
    {
      field: 'accessToken',
      title: '访问令牌',
      minWidth: 300,
    },
    {
      field: 'refreshToken',
      title: '刷新令牌',
      minWidth: 300,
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
      minWidth: 100,
      cellRender: {
        name: 'CellDict',
        props: { type: DICT_TYPE.USER_TYPE },
      },
    },
    {
      field: 'clientId',
      title: '客户端编号',
      align: 'center',
      minWidth: 120,
    },
    {
      field: 'expiresTime',
      title: '过期时间',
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
      field: 'operation',
      title: '操作',
      minWidth: 100,
      align: 'center',
      fixed: 'right',
      cellRender: {
        attrs: { click: onActionClick },
        name: 'CellAction',
        options: [
          {
            code: 'delete',
            text: '强退',
            access: ['system:oauth2-token:delete'],
          },
        ],
      },
    },
  ]
}
