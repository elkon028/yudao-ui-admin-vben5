import type { VbenFormSchema } from '#/adapter/form'
import type { ActionClickEvent, VxeTableGridOptions } from '#/adapter/vxe-table'
import type { InfraFile } from '#/api'

import Icon from '#/components/Icon/index.vue'
import { formatFileSize } from '#/utils'

/** 列表的搜索表单 */
export const useMainSearchSchema = () => [
  { label: '文件路径', field: 'path', type: 'Input' },
  { label: '文件类型', field: 'type', type: 'Input' },
  { label: '创建时间', field: 'createTime', type: 'DatePicker', props: { type: 'daterange' } },
]

/** 列表的字段 */
export const useMainGridColumns = <T = InfraFile.File>(
  onActionClick: ActionClickEvent<T>,
): VxeTableGridOptions['columns'] => [
  {
    field: 'name',
    title: '文件名',
    minWidth: 150,
  },
  {
    field: 'path',
    title: '文件路径',
    minWidth: 200,
    showOverflow: true,
  },
  {
    field: 'url',
    title: 'URL',
    minWidth: 200,
    showOverflow: true,
  },
  {
    field: 'size',
    title: '文件大小',
    align: 'center',
    minWidth: 80,
    formatter: ({ cellValue }) => formatFileSize(cellValue),
  },
  {
    field: 'type',
    title: '文件类型',
    align: 'center',
    minWidth: 120,
  },
  {
    field: 'file-content',
    title: '文件内容',
    align: 'center',
    minWidth: 80,
    className: 'cell-column-center',
    slots: {
      default: 'file-content',
    },
  },
  {
    field: 'createTime',
    title: '上传时间',
    minWidth: 120,
    formatter: 'formatDateTime',
  },
  {
    field: 'operation',
    title: '操作',
    width: 160,
    fixed: 'right',
    align: 'center',
    cellRender: {
      attrs: { click: onActionClick },
      name: 'CellAction',
      options: [
        { code: 'copyUrl', text: '复制URL', type: 'primary', icon: 'ep:copy-document' },
        { code: 'delete', text: '删除', access: ['infra:file:delete'] },
      ],
    },
  },
]

/** 表单的字段 */
export function useMainFormSchema(): VbenFormSchema[] {
  return [
    {
      fieldName: 'file',
      label: '文件上传',
      component: 'Upload',
      componentProps: {
        maxCount: 1,
        drag: true,
        autoUpload: false,
        multiple: false,
        showUploadList: true,
        class: 'w-full',
        accept: '.jpg,.jpeg,.png,.gif,.webp',
        placeholder: '请选择要上传的文件',
      },
      renderComponentContent: () => {
        return {
          default: () =>
            h('div', { class: 'el-upload__text flex flex-col gap-4' }, [
              h('div', { class: 'flex justify-center' }, [h(Icon, { icon: 'ep:upload-filled', class: 'size-10' })]),
              h('div', null, '点击或拖动文件到此区域'),
              h('div', { class: 'text-sm text-gray-400' }, '支持 jpg、jpeg、png、gif、webp 格式，文件大小不超过10M'),
            ]),
        }
      },
      rules: 'required',
    },
  ]
}
