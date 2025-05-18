<script lang="ts" setup>
import { SystemDictTypeApi } from '#/api'
import { useGridTable } from '#/hooks/useGridTable'
import { DICT_TYPE } from '#/utils/dict'

import { formColumns, gridColumns } from './data'

const [GridTable, GridApi, SearchForm, formValues] = useGridTable({
  title: '字典列表',
  formConfig: {
    columns: formColumns,
    onSubmit: () => {
      GridApi.reload(formValues.value)
    },
  },
  gridConfig: { columns: gridColumns },
  fetchDataApi: SystemDictTypeApi.getDictTypePage,
})
</script>

<template>
  <PageLayout>
    <template #header>
      <SearchForm />
    </template>
    <GridTable>
      <template #status="{ row }">
        <DictTag :type="DICT_TYPE.COMMON_STATUS" :value="row.status" />
      </template>
      <template #action>
        <el-button type="primary" link>编辑</el-button>
      </template>
    </GridTable>
  </PageLayout>
</template>
