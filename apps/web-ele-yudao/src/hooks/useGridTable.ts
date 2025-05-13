import type { VbenFormProps } from '#/adapter/form'
import type { VxeGridListeners, VxeGridProps, VxeTableGridOptions } from '#/adapter/vxe-table'

import { defineComponent, h } from 'vue'

import { useVbenVxeGrid } from '#/adapter/vxe-table'

interface optionsType {
  title?: string
  titleHelp?: string
  columns: VxeTableGridOptions['columns']
  formProps?: Recordable
  fetchDataApi: (formValues: Recordable) => Promise<any>
  formatFormValues?: (formValues: Recordable) => Recordable
}

export const useGridTable = (options: optionsType) => {
  const { title, titleHelp, columns, formProps = {}, fetchDataApi, formatFormValues } = options

  const formOptions: VbenFormProps = reactive({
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
    },
    schema: [],
    ...formProps,
  })

  function getTableColumns(
    columns: VxeTableGridOptions['columns'],
    tableColumns: Recordable[],
  ): VxeTableGridOptions['columns'] {
    return tableColumns.map((item: Recordable) => {
      const column = columns?.find((column) => column.field === item.prop)
      return {
        title: item.title,
        field: item.prop,
        slots: column ? column.slots : undefined,
        formatter: column ? column.formatter : undefined,
      }
    })
  }

  function getSearchColumns(searchColumns: Recordable[]): VbenFormProps['schema'] {
    return searchColumns.map((column: Recordable) => {
      let component = column.type
      const componentProps: Recordable = {
        clearable: true,
        placeholder: column.placeholder,
      }

      if (column.type === 'RangePicker') {
        component = 'DatePicker'
        if (column.dataType === 'LocalDateTime[]') {
          componentProps.type = 'daterange'
          componentProps.startPlaceholder = '开始日期'
          componentProps.endPlaceholder = '结束日期'
        } else if (column.dataType === 'LocalDateTime') {
          componentProps.type = 'date'
        }
      }

      return {
        component,
        componentProps,
        fieldName: column.prop,
        label: column.label,
      }
    })
  }

  const GridTable = defineComponent(
    (props: VxeGridProps, { attrs, slots }) => {
      const gridOptions: VxeTableGridOptions = {
        columns,
        exportConfig: {},
        height: 'auto',
        keepSource: true,
        pagerConfig: {},
        proxyConfig: {
          seq: true,
          ajax: {
            query: async ({ page, $grid }, formValues) => {
              // 查询前格式化查询条件
              formValues = formatFormValues?.(formValues) ?? formValues

              const data = await fetchDataApi({
                pageNo: page.currentPage,
                pageSize: page.pageSize,
                ...formValues,
              })

              const { tableConfig } = data
              if (tableConfig) {
                $grid.loadColumn(getTableColumns(columns, tableConfig.tableColumns)!)
              }
              return data
            },
            querySuccess: ({ response: { tableConfig } }) => {
              if (tableConfig) {
                const { formApi } = gridApi
                formApi.setState({ schema: getSearchColumns(tableConfig.searchColumns) })
              }
            },
          },
        },
        toolbarConfig: {
          custom: true,
          export: true,
          refresh: true,
          resizable: true,
          search: true,
          zoom: true,
        },
        rowConfig: {
          isHover: true,
        },
        checkboxConfig: {
          highlight: true,
          labelField: 'name',
        },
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

      const [Grid, gridApi] = useVbenVxeGrid({
        tableTitle: title,
        tableTitleHelp: titleHelp,
        formOptions,
        gridOptions,
        gridEvents,
      })

      return () => h(Grid, { ...props, ...attrs }, slots)
    },
    {
      name: 'GridTable',
      inheritAttrs: false,
    },
  )

  return GridTable
}
