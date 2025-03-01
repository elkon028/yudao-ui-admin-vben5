<script setup lang="ts">
import type { SetupContext } from 'vue'

import type { VbenFormProps } from '#/adapter/form'
import type { VxeGridListeners, VxeTableGridOptions } from '#/adapter/vxe-table'

import dayjs from 'dayjs'

import { useVbenVxeGrid } from '#/adapter/vxe-table'
import { DictApi } from '#/api'

const { columns = [] } = defineProps<{
  columns: VxeTableGridOptions['columns']
}>()

const slots: SetupContext['slots'] = useSlots()

const delegatedSlots = computed(() => {
  const resultSlots: string[] = []

  for (const key of Object.keys(slots)) {
    if (!['empty', 'form', 'loading', 'toolbar-actions'].includes(key)) {
      resultSlots.push(key)
    }
  }
  return resultSlots
})

interface RowType {
  category: string
  color: string
  id: string
  price: string
  productName: string
  releaseDate: string
}

const formOptions: VbenFormProps = {
  // 默认展开
  collapsed: false,
  fieldMappingTime: [['date', ['start', 'end']]],
  schema: [
    {
      component: 'Input',
      defaultValue: '1',
      fieldName: 'category',
      label: 'Category',
    },
    {
      component: 'Input',
      fieldName: 'productName',
      label: 'ProductName',
    },
    {
      component: 'Input',
      fieldName: 'price',
      label: 'Price',
    },
    {
      component: 'Select',
      componentProps: {
        allowClear: true,
        options: [
          {
            label: 'Color1',
            value: '1',
          },
          {
            label: 'Color2',
            value: '2',
          },
        ],
        placeholder: '请选择',
      },
      fieldName: 'color',
      label: 'Color',
    },
    {
      component: 'RangePicker',
      defaultValue: [dayjs().subtract(7, 'days'), dayjs()],
      fieldName: 'date',
      label: 'Date',
    },
  ],
  // 控制表单是否显示折叠按钮
  showCollapseButton: true,
  // 是否在字段值改变时提交表单
  submitOnChange: false,
  // 按下回车时是否提交表单
  submitOnEnter: false,
}

const gridOptions: VxeTableGridOptions<RowType> = {
  columns,
  exportConfig: {},
  height: 'auto',
  keepSource: true,
  pagerConfig: {},
  proxyConfig: {
    ajax: {
      query: async ({ page }, formValues) => {
        return await DictApi.getDictTypePage({
          pageNo: page.currentPage,
          pageSize: page.pageSize,
          ...formValues,
        })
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
  tableTitle: 'Example Table',
  tableTitleHelp: 'This is a example table',
  formOptions,
  gridOptions,
  gridEvents,
})
</script>

<template>
  <Grid>
    <!-- 继承默认的slot -->
    <template v-for="slotName in delegatedSlots" :key="slotName" #[slotName]="slotProps">
      <slot :name="slotName" v-bind="slotProps"></slot>
    </template>
  </Grid>
</template>
