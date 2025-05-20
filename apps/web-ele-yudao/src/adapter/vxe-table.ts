import { h } from 'vue'

import { setupVbenVxeTable, useVbenVxeGrid } from '@vben/plugins/vxe-table'

import { ElButton, ElImage } from 'element-plus'

import CellAction from '#/components/CellAction/index.vue'
import CellSwitch from '#/components/CellSwitch/index.vue'
import DictTag from '#/components/DictTag/index.vue'
import { isString } from '#/utils'

import { useVbenForm } from './form'

setupVbenVxeTable({
  configVxeTable: (vxeUI) => {
    vxeUI.setConfig({
      grid: {
        align: 'left',
        height: '100%',
        stripe: true,
        columnConfig: {
          resizable: true,
        },
        minHeight: 180,
        formConfig: {
          // 全局禁用vxe-table的表单配置，使用formOptions
          enabled: false,
        },
        customConfig: {
          storage: true,
          mode: 'drawer',
        },
        toolbarConfig: {
          import: false, // 是否导入
          export: true, // 是否导出
          refresh: true, // 是否刷新
          print: false, // 是否打印
          zoom: true, // 是否缩放
          custom: true, // 是否自定义配置
        },
        proxyConfig: {
          autoLoad: true,
          response: {
            result: 'list',
            total: 'total',
            list: '',
          },
          showActiveMsg: true,
          showResponseMsg: false,
        },
        round: true,
        showOverflow: true,
        size: 'small',
      },
    })

    // 表格配置项可以用 cellRender: { name: 'CellImage' },
    vxeUI.renderer.add('CellImage', {
      renderTableDefault(_renderOpts, params) {
        const { column, row } = params
        const src = row[column.field]
        return h(ElImage, { src, previewSrcList: [src] })
      },
    })

    // 表格配置项可以用 cellRender: { name: 'CellLink' },
    vxeUI.renderer.add('CellLink', {
      renderTableDefault(renderOpts) {
        const { props } = renderOpts
        return h(ElButton, { size: 'small', link: true }, { default: () => props?.text })
      },
    })

    // 表格配置项可以用 cellRender: { name: 'CellDict', props:{dictType: ''} },
    vxeUI.renderer.add('CellDict', {
      renderTableDefault(renderOpts, params) {
        const { props } = renderOpts
        const { column, row } = params
        if (!props) {
          return ''
        }
        // 使用 DictTag 组件替代原来的实现
        return h(DictTag, {
          type: props.type,
          value: row[column.field]?.toString(),
        })
      },
    })

    // 表格配置项可以用 cellRender: { name: 'CellSwitch', ... },
    vxeUI.renderer.add('CellSwitch', {
      renderTableDefault({ attrs, props }, { column, row }) {
        return h(CellSwitch, { attrs, props, row, column })
      },
    })

    // 表格配置项可以用 cellRender: { name: 'CellAction', ... },
    vxeUI.renderer.add('CellAction', {
      renderTableDefault({ attrs, options }, { column, row }) {
        return h(CellAction, { attrs, options, row, column })
      },
    })

    // 添加数量格式化，例如金额
    vxeUI.formats.add('formatAmount', {
      cellFormatMethod({ cellValue }, digits = 2) {
        if (cellValue === null || cellValue === undefined) {
          return ''
        }
        if (isString(cellValue)) {
          cellValue = Number.parseFloat(cellValue)
        }
        // 如果非 number，则直接返回空串
        if (Number.isNaN(cellValue)) {
          return ''
        }
        return cellValue.toFixed(digits)
      },
    })
  },
  useVbenForm,
})

export { useVbenVxeGrid }

export type * from '@vben/plugins/vxe-table'

export type ActionClickEvent = (command: string, row?: Recordable) => void
