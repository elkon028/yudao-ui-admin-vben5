import type { VxeTableGridOptions } from '#/adapter/vxe-table'
import type { SystemArea } from '#/api'

/** 列表的字段 */
export function useMainGridColumns(): VxeTableGridOptions<SystemArea.Area>['columns'] {
  return [
    {
      field: 'id',
      title: '地区编码',
      minWidth: 120,
      treeNode: true,
    },
    {
      field: 'name',
      title: '地区名称',
      minWidth: 200,
    },
  ]
}
