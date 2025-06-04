import type { VbenFormSchema } from '#/adapter/form'
import type { ActionClickEvent, VxeTableGridOptions } from '#/adapter/vxe-table'
import type { SystemNotice } from '#/api'

import { z } from '#/adapter/form'
import { CommonStatusEnum, DICT_TYPE, getDictOptions } from '#/utils'

/** 新增/修改的表单 */
export function useMainFormSchema(): VbenFormSchema[] {
  return [
    {
      fieldName: 'id',
      component: 'Input',
      dependencies: {
        triggerFields: [''],
        show: () => false,
      },
    },
    {
      fieldName: 'title',
      label: '公告标题',
      component: 'Input',
      componentProps: {
        maxlength: 50,
      },
      rules: 'required',
    },
    {
      fieldName: 'type',
      label: '公告类型',
      component: 'RadioGroup',
      componentProps: {
        options: getDictOptions(DICT_TYPE.SYSTEM_NOTICE_TYPE, 'number'),
        buttonStyle: 'solid',
        optionType: 'button',
      },
      rules: 'required',
    },
    {
      fieldName: 'content',
      label: '公告内容',
      component: 'Tinymce',
      componentProps: {
        width: '100%',
        height: 500,
      },
      rules: 'required',
    },
    {
      fieldName: 'status',
      label: '公告状态',
      component: 'RadioGroup',
      componentProps: {
        options: getDictOptions(DICT_TYPE.COMMON_STATUS, 'number'),
      },
      rules: z.number().default(CommonStatusEnum.ENABLE),
    },
    {
      fieldName: 'remark',
      label: '备注',
      component: 'Input',
      componentProps: {
        type: 'textarea',
        maxlength: 60,
        placeholder: '请输入备注',
      },
    },
  ]
}

/** 列表的搜索表单 */
export function useMainSearchSchema() {
  return [
    { label: '公告标题', field: 'title', type: 'Input' },
    { label: '公告状态', field: 'status', type: 'Select', options: getDictOptions(DICT_TYPE.COMMON_STATUS, 'number') },
  ]
}

/** 列表的字段 */
export function useMainGridColumns<T = SystemNotice.Notice>(
  onActionClick: ActionClickEvent<T>,
): VxeTableGridOptions['columns'] {
  return [
    {
      field: 'id',
      title: '公告编号',
      align: 'center',
      minWidth: 100,
    },
    {
      field: 'title',
      title: '公告标题',
      minWidth: 200,
    },
    {
      field: 'type',
      title: '公告类型',
      align: 'center',
      minWidth: 100,
      cellRender: {
        name: 'CellDict',
        props: { type: DICT_TYPE.SYSTEM_NOTICE_TYPE },
      },
    },
    {
      field: 'status',
      title: '公告状态',
      align: 'center',
      minWidth: 100,
      cellRender: {
        name: 'CellDict',
        props: { type: DICT_TYPE.COMMON_STATUS },
      },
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
            code: 'edit',
            access: ['system:notice:update'],
          },
          {
            code: 'push',
            text: '推送',
            icon: 'carbon:send',
            access: ['system:notice:update'],
          },
          {
            code: 'delete',
            access: ['system:notice:delete'],
          },
        ],
      },
    },
  ]
}
