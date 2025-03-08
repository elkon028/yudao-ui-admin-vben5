import type { VbenFormProps } from '#/adapter/form'
import type { VxeGridListeners, VxeGridProps, VxeTableGridOptions } from '#/adapter/vxe-table'

import { defineComponent, h } from 'vue'

import { useVbenVxeGrid } from '#/adapter/vxe-table'

interface optionsType {
  title?: string
  titleHelp?: string
  columns: VxeTableGridOptions['columns']
  fetchDataApi: (formValues: Recordable) => Promise<any>
}

export const useGridTable = (options: optionsType) => {
  const { title, titleHelp, columns, fetchDataApi } = options
  const GridTable = defineComponent(
    (props: VxeGridProps, { attrs, slots }) => {
      const formOptions: VbenFormProps = {
        // 默认展开
        collapsed: false,
        schema: [
          {
            component: 'Input',
            fieldName: 'name',
            formItemClass: 'col-start-1',
            componentProps: {
              allowClear: true,
              placeholder: '请输入字典名称关键字',
            },
            label: '字典名称',
          },
          {
            component: 'Input',
            componentProps: {
              allowClear: true,
              placeholder: '请输入字典类型关键字',
            },
            fieldName: 'type',
            label: '字典类型',
          },
          {
            component: 'RadioGroup',
            fieldName: 'status',
            label: '状态',
            componentProps: {
              optionType: 'button',
              options: [
                {
                  label: '不限',
                  value: undefined,
                },
                {
                  label: '启用',
                  value: 0,
                },
                {
                  label: '禁用',
                  value: 1,
                },
              ],
              placeholder: '请选择',
            },
          },
        ],
        // 控制表单是否显示折叠按钮
        showCollapseButton: true,
        // 是否在字段值改变时提交表单
        submitOnChange: false,
        // 按下回车时是否提交表单
        submitOnEnter: false,
      }

      const gridOptions: VxeTableGridOptions = {
        columns,
        exportConfig: {},
        height: 'auto',
        keepSource: true,
        pagerConfig: {},
        proxyConfig: {
          seq: true,
          ajax: {
            query: async ({ page }, formValues) => {
              const data = await fetchDataApi({
                pageNo: page.currentPage,
                pageSize: page.pageSize,
                ...formValues,
              })
              console.log(data)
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
