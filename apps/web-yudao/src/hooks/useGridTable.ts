import type { VbenFormProps } from '#/adapter/form'
import type { VxeGridListeners, VxeGridProps, VxeTableGridOptions } from '#/adapter/vxe-table'

import { defineComponent, h } from 'vue'

import { useVbenVxeGrid } from '#/adapter/vxe-table'
import { isDayjsObject } from '#/utils'

interface optionsType {
  title?: string
  titleHelp?: string
  columns: VxeTableGridOptions['columns']
  fetchDataApi: (formValues: Recordable) => Promise<any>
}

export const useGridTable = (options: optionsType) => {
  const { title, titleHelp, columns, fetchDataApi } = options

  const formOptions: VbenFormProps = reactive({
    collapsed: true,
    collapsedCols: 1,
    // 控制表单是否显示折叠按钮
    showCollapseButton: true,
    // 是否在字段值改变时提交表单
    submitOnChange: false,
    // 按下回车时是否提交表单
    submitOnEnter: false,
    actionWrapperClass: 'col-span-2 text-left',
    commonConfig: {
      labelWidth: 80,
    },
    schema: [],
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
      return {
        component: column.type,
        fieldName: column.prop,
        componentProps: {
          allowClear: true,
          placeholder: column.type === 'RangePicker' ? undefined : column.placeholder,
        },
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
              Object.entries(formValues).forEach(([key, value]) => {
                if (Array.isArray(value)) {
                  formValues[key] = value.map((item) => {
                    if (isDayjsObject(item)) {
                      return item.format('YYYY-MM-DD 00:00:00')
                    }
                    return item
                  })
                } else if (isDayjsObject(value)) {
                  formValues[key] = value.format('YYYY-MM-DD 00:00:00')
                }
              })

              const data = await fetchDataApi({
                pageNo: page.currentPage,
                pageSize: page.pageSize,
                ...formValues,
              })
              const { tableConfig } = data
              if (tableConfig) {
                $grid.loadColumn(getTableColumns(columns, tableConfig.tableColumns)!)
                formOptions.schema = getSearchColumns(tableConfig.searchColumns)
              }
              return data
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

      const [Grid] = useVbenVxeGrid({
        tableTitle: title,
        tableTitleHelp: titleHelp,
        formOptions,
        gridOptions,
        gridEvents,
      })

      return () => h(Grid, { ...props, ...attrs }, slots)
    },
    {
      inheritAttrs: false,
      name: 'GridTable',
    },
  )

  return GridTable
}
