<script lang="ts" setup>
import type { InfraDataSourceConfig } from '#/api'

import { useVbenModal } from '@vben/common-ui'

import { InfraCodegenApi, InfraDataSourceConfigApi } from '#/api'
import { useGridTable } from '#/hooks/useGridTable'

import { formColumns, gridColumns } from './data'
import ImportTable from './modules/import-table.vue'
import PreviewCode from './modules/preview-code.vue'

const [ImportModal, ImportModalApi] = useVbenModal({
  connectedComponent: ImportTable,
  destroyOnClose: true,
})

const [PreviewModal, PreviewModalApi] = useVbenModal({
  connectedComponent: PreviewCode,
  destroyOnClose: true,
})

// 数据源列表
const dataSource = ref<InfraDataSourceConfig.DataSourceConfig[]>([])
onMounted(async () => {
  dataSource.value = await InfraDataSourceConfigApi.getDataSourceConfigList()
})

const onActionClick = async (command: string, row?: Recordable) => {
  if (command === 'create') {
    ImportModalApi.setData({}).open()
  } else if (command === 'preview') {
    PreviewModalApi.setData(row).open()
  }
}

const [GridTable, GridApi, SearchForm, formValues] = useGridTable({
  title: '代码生成列表',
  formConfig: {
    columns: formColumns,
    onSubmit: () => {
      GridApi.reload(formValues.value)
    },
  },
  gridConfig: { columns: gridColumns(onActionClick) },
  fetchDataApi: InfraCodegenApi.getCodegenTablePage,
})
</script>

<template>
  <PageLayout>
    <template #header>
      <SearchForm />
    </template>
    <ImportModal @success="GridApi.query()" />
    <PreviewModal />
    <GridTable>
      <template #toolbar-tools>
        <el-button round type="primary" v-access:code="['infra:codegen:create']" @click="onActionClick('create')">
          <Icon icon="ep:plus" />
          <span>新增</span>
        </el-button>
      </template>
      <template #dataSource="{ row }">
        {{ dataSource.find((config) => config.id === row.dataSourceConfigId)?.name }}
      </template>
    </GridTable>
  </PageLayout>
</template>
