<script lang="ts" setup>
import type { VxeGridListeners, VxeGridProps } from '#/adapter/vxe-table'

import { useVbenVxeGrid } from '#/adapter/vxe-table'

import { MOCK_TABLE_DATA } from './table-data'

interface RowType {
  address: string
  age: number
  id: number
  name: string
  nickname: string
  role: string
}

// 模拟接口
const findPageList = (limit: number = 20, page: number) => {
  return new Promise<{
    items: RowType[]
    meta: {
      total: number
    }
  }>((resolve) => {
    setTimeout(() => {
      resolve({
        items: MOCK_TABLE_DATA.slice((page - 1) * limit, page * limit),
        meta: {
          total: MOCK_TABLE_DATA.length,
        },
      })
    }, 2000)
  })
}

const gridOptions: VxeGridProps<RowType> = {
  columns: [
    { title: '序号', type: 'seq', width: 50 },
    { title: '全选', type: 'checkbox', width: 100 },
    { field: 'name', title: 'Name' },
    { field: 'age', sortable: true, title: 'Age', width: 100 },
    { field: 'nickname', title: 'Nickname' },
    { field: 'role', title: 'Role' },
    { field: 'address', showOverflow: true, title: 'Address' },
  ],
  sortConfig: {
    multiple: true,
  },
  checkboxConfig: {
    highlight: true,
  },
  height: 'auto',
  keepSource: true,
  pagerConfig: {},
  proxyConfig: {
    response: {
      list: 'items',
      result: 'items', // 配置响应结果列表字段
      total: 'meta.total', // 配置响应结果总页数字段
    },
    ajax: {
      query: ({ page }) => {
        // 默认接收 Promise<{ result: [], page: { total: 100 } }>
        return findPageList(page.pageSize, page.currentPage)
      },
    },
  },
}

const gridEvents: VxeGridListeners<RowType> = {
  cellClick: ({ row }) => {
    ElMessage.info(`cell-click: ${row.name}`)
  },
}

const [Grid, gridApi] = useVbenVxeGrid({ gridEvents, gridOptions })

const showBorder = gridApi.useStore((state) => state.gridOptions?.border)
const showStripe = gridApi.useStore((state) => state.gridOptions?.stripe)

function changeBorder() {
  gridApi.setGridOptions({
    border: !showBorder.value,
  })
}

function changeStripe() {
  gridApi.setGridOptions({
    stripe: !showStripe.value,
  })
}

function changeLoading() {
  gridApi.setLoading(true)
  setTimeout(() => {
    gridApi.setLoading(false)
  }, 2000)
}
</script>

<template>
  <Page
    desc="表格组件常用于快速开发数据展示与交互界面，示例数据为静态数据。该组件是对vxe-table进行简单的二次封装，大部分属性与方法与vxe-table保持一致。"
    grow
    title="表格基础示例">
    <Grid>
      <template #toolbar-actions>
        <ElButton class="mr-2" type="primary">左侧插槽</ElButton>
      </template>
      <template #toolbar-tools>
        <ElButton class="mr-2" type="primary" @click="changeBorder"> {{ showBorder ? '隐藏' : '显示' }}边框 </ElButton>
        <ElButton class="mr-2" type="primary" @click="changeLoading"> 显示loading </ElButton>
        <ElButton class="mr-2" type="primary" @click="changeStripe">
          {{ showStripe ? '隐藏' : '显示' }}斑马纹
        </ElButton>
      </template>
    </Grid>
  </Page>
</template>
