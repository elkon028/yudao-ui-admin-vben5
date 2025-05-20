import type { ExtendedVxeGridApi, VxeGridListeners, VxeGridProps, VxeTableGridOptions } from '#/adapter/vxe-table'
import type { SearchFormProps } from '#/components/SearchForm/types'

import { defineComponent, h } from 'vue'

import { useVbenVxeGrid } from '#/adapter/vxe-table'
import { formatDate, isDate, isDayjsObject, mergeWithArrayOverride } from '#/utils'

interface GridTableProps {
  title?: string
  titleHelp?: string
  formConfig?: SearchFormProps
  gridConfig?: Recordable
  fetchDataApi: (params: Recordable) => Promise<any>
  afterFetchData?: (data: any) => any
  afterDataSuccess?: (response?: any) => any
}

const defaultGridConfig: VxeTableGridOptions = {
  id: undefined,
  columns: [],
  align: 'left',
  height: '100%',
  stripe: true,
  toolbarConfig: {
    zoom: true, // 是否缩放
    resizable: true,
    refresh: true, // 是否刷新
    search: false, // 是否显示搜索
    custom: true, // 是否自定义配置
    import: false, // 是否导入
    export: false, // 是否导出
    print: false, // 是否打印
  },
  rowConfig: {
    useKey: true,
    isHover: true,
  },
  columnConfig: {
    useKey: true,
  },
  customConfig: {
    storage: true,
    mode: 'drawer',
  },
  exportConfig: {
    types: ['csv'],
  },
  resizableConfig: {
    isDblclickAutoWidth: true,
  },
  checkboxConfig: {
    highlight: true,
    labelField: 'name',
  },
}

function formatFormValues(formValues: Recordable) {
  Object.entries(formValues).forEach(([key, value]) => {
    if (Array.isArray(value)) {
      const [startTime, endTime] = value
      if ((isDate(startTime) && isDate(endTime)) || (isDayjsObject(startTime) && isDayjsObject(endTime))) {
        formValues[key] = [formatDate(startTime, 'YYYY-MM-DD 00:00:00'), formatDate(endTime, 'YYYY-MM-DD 23:59:59')]
      }
    } else if (isDate(value) || isDayjsObject(value)) {
      formValues[key] = formatDate(value, 'YYYY-MM-DD 00:00:00')
    }
  })
  return formValues
}

function getTableColumns(
  columns: VxeTableGridOptions['columns'],
  tableConfig: Recordable,
): VxeTableGridOptions['columns'] {
  columns = columns || []
  const tableColumns = tableConfig?.tableColumns || []
  const seqColumn = columns.find((column) => column.type === 'seq')
  const actionColumn = columns.find(
    (column) => column.slots?.default === 'action' || column.cellRender?.name === 'CellAction',
  )

  for (const item of columns) {
    // 填充本地设置
    if (item.type === 'seq' || item.slots?.default === 'action' || item.cellRender?.name === 'CellAction') continue
    if (!tableColumns.some((column: Recordable) => column.field === item.field)) {
      tableColumns.push(item)
    }
  }

  if (seqColumn) tableColumns.unshift(seqColumn)
  if (actionColumn) tableColumns.push(actionColumn)

  return tableColumns.map((item: Recordable) => {
    item.field = item.field?.replaceAll('$', '.')
    // 优先本地设置
    const local = columns.find((column) => column.field === item.field && item.field)
    if (item.dataType === 'LocalDateTime') {
      item.formatter = 'formatDateTime'
    } else if (item.dataType === 'LocalDate') {
      item.formatter = 'formatDate'
    }

    if (item.type === 'seq') {
      item.align = 'center'
      item.minWidth = 60
    }

    if (item.slots?.default === 'action' || item.cellRender?.name === 'CellAction') {
      item.field = '_action'
      item.showOverflow = 'ellipsis'
      item.align = item.align || 'center'
      item.fixed = item.fixed || 'right'
    }

    return {
      // 优先本地设置
      type: local?.type || item.type,
      slots: local?.slots || item.slots,
      formatter: local?.formatter || item.formatter,
      treeNode: local?.treeNode || item.treeNode,
      className: local?.className || item.className,
      cellRender: local?.cellRender || item.cellRender,
      showOverflow: local?.showOverflow || item.showOverflow,
      // 优先远程设置
      title: item.title || local?.title,
      field: item.field || local?.field,
      width: item.width || local?.width,
      align: item.align || local?.align,
      fixed: item.fixed || local?.fixed,
      visible: item.visible || local?.visible,
    }
  })
}

export const useGridTable = (
  options: GridTableProps,
): [typeof GridTable, ExtendedVxeGridApi, typeof SearchForm, Ref<Recordable>] => {
  const {
    title,
    titleHelp,
    formConfig,
    gridConfig = {},
    fetchDataApi,
    afterFetchData = (data) => data,
    afterDataSuccess = (response) => response,
  } = options

  defaultGridConfig.id = fetchDataApi.name

  const gridOptions: VxeTableGridOptions = {
    proxyConfig: {
      seq: true,
      ajax: {
        query: async ({ page }, formValues) => {
          // 查询前格式化查询条件
          formValues = formatFormValues(formValues)

          const data = await fetchDataApi({
            pageNo: page.currentPage,
            pageSize: page.pageSize,
            ...formValues,
          })

          return afterFetchData(data)
        },
        querySuccess: (data) => {
          const { tableConfig } = data.response

          const gridColumns = getTableColumns(gridConfig.columns, tableConfig)

          GridApi.setGridOptions({ columns: gridColumns })

          afterDataSuccess(data)
        },
      },
    },
    ...mergeWithArrayOverride(defaultGridConfig, gridConfig),
  }

  const gridEvents: VxeGridListeners = {}

  const [Grid, GridApi] = useVbenVxeGrid({
    tableTitle: title,
    tableTitleHelp: titleHelp,
    gridOptions,
    gridEvents,
  })

  const [SearchForm, formValues] = useSearchForm(formConfig)

  const GridTable = defineComponent(
    (props: VxeGridProps, { attrs, slots }) => {
      return () => h(Grid, { ...props, ...attrs }, slots)
    },
    { name: 'GridTable', inheritAttrs: false },
  )

  return [GridTable, GridApi, SearchForm, formValues]
}
