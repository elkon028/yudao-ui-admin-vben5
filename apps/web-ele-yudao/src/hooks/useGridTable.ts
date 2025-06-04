import type {
  ExtendedVxeGridApi,
  VxeGridListeners,
  VxeGridProps,
  VxeGridPropTypes,
  VxeTableGridOptions,
} from '#/adapter/vxe-table'
import type { SearchFormProps } from '#/components/SearchForm/types'

import { defineComponent, h } from 'vue'

import { useVbenVxeGrid } from '#/adapter/vxe-table'
import { formatDate, isDate, isDayjsObject, isFunction, merge } from '#/utils'

interface GridTableProps {
  title?: string
  titleHelp?: string
  formConfig?: SearchFormProps
  gridConfig?: VxeTableGridOptions
  gridEvents?: VxeGridListeners
  params?: Recordable
  fetchDataApi: (params: Recordable) => Promise<any>
  afterFetchData?: (data: any) => any
  afterDataSuccess?: (data: any) => any
}

const defaultGridConfig: VxeTableGridOptions = {
  size: 'small',
  align: 'left',
  height: '100%',
  stripe: true,
  round: true,
  showOverflow: true,
  keepSource: true,
  columnConfig: {
    resizable: true,
  },
  cellConfig: {
    height: 40,
  },
  minHeight: 180,
  formConfig: {
    // 全局禁用vxe-table的表单配置，使用formOptions
    enabled: false,
  },
  rowConfig: {
    useKey: true,
    isHover: true,
  },
  customConfig: {
    storage: false,
    mode: 'drawer',
  },
  toolbarConfig: {
    search: false, // 是否显示搜索框
    import: false, // 是否导入
    export: false, // 是否导出
    refresh: true, // 是否刷新
    print: true, // 是否打印
    zoom: true, // 是否缩放
    custom: true, // 是否自定义配置
  },
  proxyConfig: {
    seq: true,
    enabled: true,
    autoLoad: true,
    showActiveMsg: true,
    showResponseMsg: false,
    response: {
      result: 'list',
      total: 'total',
      list: '', // 不分页场景下，数据在data中
    },
  },
  printConfig: {
    columnFilterMethod: ({ column }) => {
      return (
        !['checkbox', 'expand', 'radio', 'seq'].includes(column.type || '') && !['_action'].includes(column.field || '')
      )
    },
  },
  resizableConfig: {
    isDblclickAutoWidth: true,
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

function formatTableColumns(columns: VxeTableGridOptions['columns']): VxeTableGridOptions['columns'] {
  columns = columns || []

  return columns.map((item: VxeGridPropTypes.Column) => {
    if (item.type === 'seq') {
      item.align = 'center'
      item.minWidth = 60
    }

    if (item.slots?.default === 'action' || item.cellRender?.name === 'CellAction') {
      item.field = '_action'
      item.showOverflow = false
      item.align = item.align || 'center'
      item.fixed = item.fixed || 'right'
      item.minWidth = item.minWidth || 120
      item.width = item.width || 130
    }

    return item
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
    gridEvents = {},
    params = {},
    fetchDataApi,
    afterFetchData = (data) => data,
    afterDataSuccess = (data) => data,
  } = options

  if (isFunction(fetchDataApi)) {
    defaultGridConfig.id = fetchDataApi.name
    defaultGridConfig.customConfig!.storage = true
  }

  gridConfig.columns = formatTableColumns(gridConfig.columns)

  const gridOptions: VxeTableGridOptions = {
    ...merge(
      {
        proxyConfig: {
          ajax: {
            query: async ({ page }, formValues) => {
              // 查询前格式化查询条件
              formValues = formatFormValues(formValues)

              const data = await fetchDataApi({
                pageNo: page.currentPage,
                pageSize: page.pageSize,
                ...params,
                ...formValues,
              })

              return afterFetchData(data)
            },
            querySuccess: (data) => {
              afterDataSuccess(data)
            },
          },
        },
      },
      gridConfig,
      defaultGridConfig,
    ),
  }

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
