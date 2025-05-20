<script lang="ts" setup>
import { SystemDictTypeApi } from '#/api'
import { useGridTable } from '#/hooks/useGridTable'

import { formColumns, gridColumns } from './data'

const onActionClick = async (command: string, row?: Recordable) => {
  console.log(command, row)
}

const [GridTable, GridApi, SearchForm, formValues] = useGridTable({
  title: '字典列表',
  formConfig: {
    columns: formColumns,
    onSubmit: () => {
      GridApi.reload(formValues.value)
    },
  },
  gridConfig: { columns: gridColumns(onActionClick) },
  fetchDataApi: SystemDictTypeApi.getDictTypePage,
})
</script>

<template>
  <PageLayout>
    <template #header>
      <SearchForm />
    </template>
    <GridTable />
  </PageLayout>
</template>
