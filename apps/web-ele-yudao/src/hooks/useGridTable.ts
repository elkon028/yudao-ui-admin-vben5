import type { VbenFormProps } from '#/adapter/form'
import type { ExtendedVxeGridApi, VxeGridListeners, VxeGridProps, VxeTableGridOptions } from '#/adapter/vxe-table'

import { defineComponent, h } from 'vue'

import { useVbenVxeGrid } from '#/adapter/vxe-table'
import { formatDate, getIntDictOptions, isDate, isDayjsObject, mergeWithArrayOverride } from '#/utils'

interface GridTableProps {
  title?: string
  titleHelp?: string
  formConfig?: Recordable
  gridConfig?: Recordable
  fetchDataApi: (params: Recordable) => Promise<any>
  afterFetchData?: (data: any) => any
  afterDataSuccess?: (response?: any) => any
}

const defaultFormConfig = {
  schema: [],
  collapsed: true,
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

const defaultGridConfig: VxeTableGridOptions = {
  id: undefined,
  columns: [],
  align: 'left',
  height: '100%',
  stripe: true,
  toolbarConfig: {
    custom: true,
    export: true,
    refresh: true,
    resizable: true,
    search: false,
    zoom: true,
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
  const actionColumn = columns.find((column) => column.slots?.default === 'action')

  for (const item of columns) {
    // 填充本地设置
    if (item.type === 'seq' || item.slots?.default === 'action') continue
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

    if (item.slots?.default === 'action') {
      item.field = '_action'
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
      component: schema?.component || column.component || 'Input',
      componentProps: Object.assign(
        {
          clearable: true,
          placeholder: column.placeholder,
        },
        schema?.componentProps || {},
      ),
    }

    if (result.component === 'DatePicker') {
      if (column.dataType === 'LocalDateTime[]' || result.componentProps?.type === 'daterange') {
        result.componentProps.type = 'daterange'
        result.componentProps.startPlaceholder = '开始日期'
        result.componentProps.endPlaceholder = '结束日期'
      } else if (column.dataType === 'LocalDateTime' || result.componentProps?.type === 'date') {
        result.componentProps.type = 'date'
        result.componentProps.placeholder = '请选择日期'
      }
    } else if (result.component === 'Integer' && column.format) {
      result.component = 'Select'
      result.componentProps.options = getIntDictOptions(column.format)
    }

    return result
  })
}

export const useGridTable = (options: GridTableProps): [any, ExtendedVxeGridApi] => {
  const {
    title,
    titleHelp,
    formConfig = {},
    gridConfig = {},
    fetchDataApi,
    afterFetchData = (data) => data,
    afterDataSuccess = (response) => response,
  } = options

  defaultGridConfig.id = fetchDataApi.name

  const formOptions: VbenFormProps = reactive({
    ...mergeWithArrayOverride(defaultFormConfig, formConfig),
  })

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
          const formSchema = getSearchColumns(formConfig.schema, tableConfig)
          const gridColumns = getTableColumns(gridConfig.columns, tableConfig)

          // console.log({ formSchema, gridColumns })

          GridApi.setGridOptions({ columns: gridColumns })

          if (formSchema?.length) {
            GridApi.formApi.setState({ schema: formSchema })
            GridApi.toggleSearchForm(true)
          } else {
            GridApi.setGridOptions({ toolbarConfig: { search: false } })
            GridApi.toggleSearchForm(false)
          }

          afterDataSuccess(data)
        },
      },
    },
    ...mergeWithArrayOverride(defaultGridConfig, gridConfig),
  }

  const gridEvents: VxeGridListeners = {
    // 列宽拖动发生变化时
    // resizableChange: (params) => {
    //   console.log(params)
    // },
    // pageChange: ({ currentPage, pageSize }) => {
    //   console.log({ currentPage, pageSize })
    // },
  }

  const [Grid, GridApi] = useVbenVxeGrid({
    tableTitle: title,
    tableTitleHelp: titleHelp,
    formOptions,
    gridOptions,
    gridEvents,
  })

  const GridTable = defineComponent(
    (props: VxeGridProps, { attrs, slots }) => {
      return () => h(Grid, { ...props, ...attrs }, slots)
    },
    { name: 'GridTable', inheritAttrs: false },
  )

  return [GridTable, GridApi]
}
