<script lang="ts" setup>
import { SystemPostApi } from '#/api'

import { formColumns, gridColumns } from './data'

const onActionClick = async (command: string, row?: Recordable) => {
  console.log(command, row)
}

const [GridTable, GridApi, SearchForm, formValues] = useGridTable({
  title: '套餐列表',
  formConfig: {
    columns: formColumns,
    onSubmit: () => {
      GridApi.reload(formValues.value)
    },
  },
  gridConfig: { columns: gridColumns(onActionClick) },
  fetchDataApi: SystemPostApi.getPostPage,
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
