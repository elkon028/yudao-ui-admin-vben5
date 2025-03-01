<script lang="ts" setup>
import type { VbenFormProps } from '#/adapter/form'
import type { VxeGridListeners, VxeTableGridOptions } from '#/adapter/vxe-table'

import { Page } from '@vben/common-ui'

import dayjs from 'dayjs'

import { useVbenVxeGrid } from '#/adapter/vxe-table'
import { DictApi } from '#/api'
import { DICT_TYPE } from '#/utils/dict'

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
  checkboxConfig: {
    highlight: true,
    labelField: 'name',
  },
  columns: [
    { title: '序号', type: 'seq', width: 50 },
    { field: 'name', title: '名称', align: 'left' },
    { field: 'type', title: '字典类型' },
    { field: 'status', title: '状态', slots: { default: 'status' } },
    { field: 'remark', title: '备注' },
    { field: 'createTime', title: '创建时间', formatter: 'formatDateTime' },
    {
      field: 'action',
      fixed: 'right',
      slots: { default: 'action' },
      title: '操作',
      width: 120,
    },
  ],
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
  <Page auto-content-height>
    <Grid>
      <template #status="{ row }">
        <DictTag :type="DICT_TYPE.COMMON_STATUS" :value="row.status" />
      </template>
      <template #action>
        <AButton type="link">编辑</AButton>
      </template>
    </Grid>
  </Page>
</template>
