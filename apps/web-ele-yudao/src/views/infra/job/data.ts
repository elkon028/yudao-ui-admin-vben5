import type { VbenFormSchema } from '#/adapter/form'
import type { ActionClickEvent, VxeTableGridOptions } from '#/adapter/vxe-table'
import type { InfraJob, InfraJobLog } from '#/api'

import { DICT_TYPE, formatDateTime, getDictOptions, InfraJobStatusEnum } from '#/utils'

/** 列表的搜索表单 */
export const useMainSearchSchema = () => [
  { label: '处理器', field: 'handlerName', type: 'Input' },
  { label: '任务名称', field: 'name', type: 'Input' },
  { label: '任务状态', field: 'status', type: 'Select', options: getDictOptions(DICT_TYPE.INFRA_JOB_STATUS, 'number') },
]

/** 列表的字段 */
export function useMainGridColumns<T = InfraJob.Job>(
  onActionClick: ActionClickEvent<T>,
): VxeTableGridOptions['columns'] {
  return [
    {
      field: 'id',
      title: '任务编号',
      align: 'center',
      minWidth: 80,
    },
    {
      field: 'name',
      title: '任务名称',
      minWidth: 120,
    },
    {
      field: 'status',
      title: '任务状态',
      align: 'center',
      minWidth: 100,
      cellRender: {
        name: 'CellDict',
        props: { type: DICT_TYPE.INFRA_JOB_STATUS },
      },
    },
    {
      field: 'handlerName',
      title: '处理器名字',
      minWidth: 180,
    },
    {
      field: 'handlerParam',
      title: '处理器参数',
      minWidth: 140,
    },
    {
      field: 'cronExpression',
      title: 'CRON 表达式',
      minWidth: 120,
    },
    {
      title: '操作',
      cellRender: {
        attrs: { click: onActionClick },
        name: 'CellAction',
        options: [
          {
            code: 'edit',
            access: ['infra:job:update'],
          },
          {
            code: 'update-status',
            text: '开启',
            icon: 'carbon:play',
            disabled: ({ row }: any) => row.status === InfraJobStatusEnum.NORMAL,
            access: ['infra:job:update'],
          },
          {
            code: 'update-status',
            text: '暂停',
            icon: 'carbon:pause',
            disabled: ({ row }: any) => row.status === InfraJobStatusEnum.STOP,
            access: ['infra:job:update'],
          },
          {
            code: 'trigger',
            text: '执行',
            icon: 'carbon:run',
            access: ['infra:job:trigger'],
          },
          {
            code: 'detail',
            text: '详情',
            icon: 'carbon:document-view',
            access: ['infra:job:query'],
          },
          {
            code: 'logs',
            text: '日志',
            icon: 'carbon:update-now',
            access: ['infra:job:query'],
          },
          {
            code: 'delete',
            access: ['infra:job:delete'],
          },
        ],
      },
    },
  ]
}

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
      fieldName: 'name',
      label: '任务名称',
      component: 'Input',
      componentProps: {
        maxlength: 20,
        placeholder: '请输入任务名称',
      },
      rules: 'required',
    },
    {
      fieldName: 'handlerName',
      label: '处理器名字',
      component: 'Input',
      componentProps: {
        maxlength: 40,
        placeholder: '请输入处理器的名字',
        // readonly: ({ values }) => !!values.id,
      },
      rules: 'required',
      // TODO @芋艿：在修改场景下，禁止调整
    },
    {
      fieldName: 'handlerParam',
      label: '处理器参数',
      component: 'Input',
      componentProps: {
        maxlength: 60,
        placeholder: '请输入处理器的参数',
      },
    },
    {
      fieldName: 'cronExpression',
      label: 'CRON 表达式',
      component: 'Input',
      componentProps: {
        maxlength: 40,
        placeholder: '请输入 CRON 表达式',
      },
      rules: 'required',
      // TODO @芋艿：未来支持动态的 CRON 表达式选择
    },
    {
      fieldName: 'retryCount',
      label: '重试次数',
      component: 'InputNumber',
      componentProps: {
        min: 0,
        placeholder: '请输入重试次数。设置为 0 时，不进行重试',
      },
      rules: 'required',
    },
    {
      fieldName: 'retryInterval',
      label: '重试间隔',
      component: 'InputNumber',
      componentProps: {
        min: 0,
        placeholder: '请输入重试间隔，单位：毫秒。设置为 0 时，无需间隔',
      },
      rules: 'required',
    },
    {
      fieldName: 'monitorTimeout',
      label: '监控超时时间',
      component: 'InputNumber',
      componentProps: {
        min: 0,
        placeholder: '请输入监控超时时间，单位：毫秒',
      },
    },
  ]
}

/** 日志列表的搜索表单 */
export const useLogsSearchSchema = () => [
  { label: '处理器', field: 'handlerName', type: 'Input' },
  { label: '开始时间', field: 'beginTime', type: 'DatePicker' },
  { label: '结束时间', field: 'endTime', type: 'DatePicker' },
  { label: '任务状态', field: 'status', type: 'Select', options: getDictOptions(DICT_TYPE.INFRA_JOB_STATUS, 'number') },
]

/** 日志列表列配置 */
export function useLogsGridColumns<T = InfraJobLog.JobLog>(
  onActionClick: ActionClickEvent<T>,
): VxeTableGridOptions['columns'] {
  return [
    {
      field: 'id',
      title: '日志编号',
      minWidth: 80,
    },
    {
      field: 'jobId',
      title: '任务编号',
      minWidth: 80,
    },
    {
      field: 'handlerName',
      title: '处理器的名字',
      minWidth: 180,
    },
    {
      field: 'handlerParam',
      title: '处理器的参数',
      minWidth: 140,
    },
    {
      field: 'executeIndex',
      title: '第几次执行',
      minWidth: 100,
    },
    {
      field: 'beginTime',
      title: '执行时间',
      minWidth: 280,
      formatter: ({ row }) => {
        return `${formatDateTime(row.beginTime)} ~ ${formatDateTime(row.endTime)}`
      },
    },
    {
      field: 'duration',
      title: '执行时长',
      minWidth: 120,
      formatter: ({ row }) => {
        return `${row.duration} 毫秒`
      },
    },
    {
      field: 'status',
      title: '任务状态',
      minWidth: 100,
      cellRender: {
        name: 'CellDict',
        props: { type: DICT_TYPE.INFRA_JOB_LOG_STATUS },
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
            access: ['infra:job:query'],
          },
        ],
      },
    },
  ]
}
