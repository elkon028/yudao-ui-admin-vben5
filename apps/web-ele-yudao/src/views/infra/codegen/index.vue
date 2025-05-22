<script lang="ts" setup>
import { InfraCodegenApi, InfraDataSourceConfigApi } from '#/api'
import { useGridTable } from '#/hooks/useGridTable'

import { formColumns, gridColumns } from './data'

// 数据源列表
const dataSource = ref<InfraDataSourceConfigApi.InfraDataSourceConfigApi.DataSourceConfig[]>([])
onMounted(async () => {
  dataSource.value = await InfraDataSourceConfigApi.getDataSourceConfigList()
})

const onActionClick = async (command: string, row?: Recordable) => {
  console.log(command, row)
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
