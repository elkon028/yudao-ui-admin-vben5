import type { ActionClickEvent, VxeTableGridOptions } from '#/adapter/vxe-table'

import { DICT_TYPE, getDictOptions } from '#/utils'

export const useMainSearchSchema = () => [
  { label: '用户昵称', field: 'nickname', type: 'Input' },
  { label: 'openid', field: 'openid', type: 'Input' },
  { label: '社交平台', field: 'type', type: 'Select', options: getDictOptions(DICT_TYPE.SYSTEM_SOCIAL_TYPE, 'number') },
  { label: '创建时间', field: 'createTime', type: 'DatePicker', props: { type: 'daterange' } },
]

export const useMainGridColumns = (onActionClick: ActionClickEvent): VxeTableGridOptions['columns'] => [
  {
    title: '社交平台',
    field: 'type',
    cellRender: {
      name: 'CellDict',
      props: { type: DICT_TYPE.SYSTEM_SOCIAL_TYPE },
    },
  },
  {
    title: '用户头像',
    field: 'avatar',
    align: 'center',
    width: 80,
    cellRender: {
      name: 'CellImage',
      props: { class: 'size-[32px] mt-[6px]' },
    },
  },
  { title: '用户昵称', field: 'nickname' },
  { title: '社交 openid', field: 'openid' },
  { title: '创建时间', field: 'createTime', formatter: 'formatDateTime' },
  { title: '更新时间', field: 'updateTime', formatter: 'formatDateTime' },
  {
    title: '操作',
    cellRender: {
      name: 'CellAction',
      attrs: { click: onActionClick },
      options: [
        {
          text: '详情',
          code: 'detail',
          type: 'primary',
          icon: 'carbon:document-view',
          access: ['system:social-user:query'],
        },
      ],
    },
  },
]
