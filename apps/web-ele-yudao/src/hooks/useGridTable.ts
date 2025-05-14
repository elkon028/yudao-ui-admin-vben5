import type { VbenFormProps } from '#/adapter/form'
import type { VxeGridListeners, VxeGridProps, VxeTableGridOptions } from '#/adapter/vxe-table'

import { defineComponent, h } from 'vue'

import { useVbenVxeGrid } from '#/adapter/vxe-table'
import { getIntDictOptions } from '#/utils/dict'

interface OptionsType {
  title?: string
  titleHelp?: string
  formConfig?: Recordable
  gridConfig?: Recordable
  fetchDataApi: (params: Recordable) => Promise<any>
  formatFormValues?: (formValues: Recordable) => Recordable
}

const defaultFormConfig = {
  schema: [],
  collapsed: true,
  collapsedCols: 1,
  // 控制表单是否显示折叠按钮
  showCollapseButton: true,
  // 是否在字段值改变时提交表单
  submitOnChange: false,
  // 按下回车时是否提交表单
  submitOnEnter: false,
  actionButtonsReverse: true,
  compact: true,
  wrapperClass: 'grid-cols-4',
  commonConfig: {
    labelWidth: 80,
    componentProps: {
      clearable: true,
    },
  },
}

const defaultGridConfig = {
  columns: [],
  exportConfig: {},
  height: 'auto',
  keepSource: true,
  toolbarConfig: {
    custom: true,
    export: true,
    refresh: true,
    resizable: true,
    search: true,
    zoom: true,
  },
  rowConfig: {
    useKey: true,
    isHover: true,
  },
  columnConfig: {
    useKey: true,
  },
  checkboxConfig: {
    highlight: true,
    labelField: 'name',
  },
}

function getTableColumns(
  columns: VxeTableGridOptions['columns'],
  tableConfig: Recordable,
): VxeTableGridOptions['columns'] {
  columns = columns || []
  const tableColumns = tableConfig?.tableColumns || []
  const seqColumn = columns.find((column) => column.type === 'seq')
  const actionColumn = columns.find((column) => column.slots?.default === 'action')

  columns.forEach((item) => {
    // 填充本地设置
    if (item.type === 'seq' || item.slots?.default === 'action') {
      return
    }
    if (!tableColumns.some((column: Recordable) => column.field === item.field)) {
      tableColumns.push(item)
    }
  })

  if (seqColumn) tableColumns.unshift(seqColumn)
  if (actionColumn) tableColumns.push(actionColumn)

  return tableColumns.map((item: Recordable) => {
    item.field = item.field?.replaceAll('$', '.')
    // 优先本地设置
    const local = columns.find((column) => column.field === item.field)
    return {
      title: local?.title || item.title,
      field: local?.field || item.field,
      type: local?.type || item.type,
      width: local?.width || item.width,
      align: local?.align || item.align,
      slots: local?.slots || item.slots,
      formatter: local?.formatter || item.formatter,
    }
  })
}

function getSearchColumns(schemas: VbenFormProps['schema'], tableConfig: Recordable): VbenFormProps['schema'] {
  schemas = schemas || []
  const searchColumns = tableConfig?.searchColumns || []
  schemas.forEach((item) => {
    // 填充本地设置
    if (!searchColumns.some((column: Recordable) => column.fieldName === item.fieldName)) {
      searchColumns.push(item)
    }
  })
  return searchColumns.map((column: Recordable) => {
    const schema = schemas.find((item) => item.fieldName === column.fieldName)
    // 优先本地设置
    const result: Recordable = {
      label: schema?.label || column.label,
      fieldName: schema?.fieldName || column.fieldName,
      component: schema?.component || column.component,
      componentProps: schema?.componentProps || {
        clearable: true,
        placeholder: column.placeholder,
      },
    }

    if (result.component === 'RangePicker') {
      result.component = 'DatePicker'
      if (column.dataType === 'LocalDateTime[]') {
        result.componentProps.type = 'daterange'
        result.componentProps.startPlaceholder = '开始日期'
        result.componentProps.endPlaceholder = '结束日期'
      } else if (column.dataType === 'LocalDateTime') {
        result.componentProps.type = 'date'
      }
    } else if (result.component === 'Integer' && column.format) {
      result.component = 'Select'
      result.componentProps.options = getIntDictOptions(column.format)
    }

    return result
  })
}

export const useGridTable = (options: OptionsType) => {
  const { title, titleHelp, formConfig = {}, gridConfig = {}, fetchDataApi, formatFormValues } = options

  const formOptions: VbenFormProps = reactive({
    ...defaultFormConfig,
    ...formConfig,
  })

  const GridApi = ref()

  const gridOptions: VxeTableGridOptions = {
    proxyConfig: {
      seq: true,
      ajax: {
        query: async ({ page }, formValues) => {
          // 查询前格式化查询条件
          formValues = formatFormValues?.(formValues) ?? formValues

          return await fetchDataApi({
            pageNo: page.currentPage,
            pageSize: page.pageSize,
            ...formValues,
          })
        },
        querySuccess: ({ response: { tableConfig } }) => {
          const formSchema = getSearchColumns(formConfig.schema, tableConfig)
          const gripColumns = getTableColumns(gridConfig.columns, tableConfig)
          GridApi.value.grid.loadColumn(gripColumns)
          if (formSchema?.length) {
            GridApi.value.formApi.setState({ schema: formSchema })
          } else {
            GridApi.value.setGridOptions({ toolbarConfig: { search: false }, formOptions: null })
            GridApi.value.toggleSearchForm(false)
          }
        },
      },
    },
    ...defaultGridConfig,
    ...gridConfig,
  }

  const gridEvents: VxeGridListeners = {
    // 列宽拖动发生变化时
    resizableChange: (params) => {
      console.log(params)
    },
    pageChange: ({ currentPage, pageSize }) => {
      console.log({ currentPage, pageSize })
    },
  }

  const GridTable = defineComponent(
    (props: VxeGridProps, { attrs, slots }) => {
      const [Grid, gridApi] = useVbenVxeGrid({
        tableTitle: title,
        tableTitleHelp: titleHelp,
        formOptions,
        gridOptions,
        gridEvents,
      })

      GridApi.value = gridApi
      return () => h(Grid, { ...props, ...attrs }, slots)
    },
    {
      name: 'GridTable',
      inheritAttrs: false,
    },
  )

  return [GridTable, GridApi]
}
