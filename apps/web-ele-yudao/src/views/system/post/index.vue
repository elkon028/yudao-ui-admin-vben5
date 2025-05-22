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
    <GridTable>
      <template #toolbar-tools>
        <el-button round type="primary" v-access:code="['system:post:create']" @click="onActionClick('create')">
          <Icon icon="ep:plus" />
          <span>新增岗位</span>
        </el-button>
        <GridExportButton
          file-name="岗位列表.xls"
          code="system:post:export"
          :api="SystemPostApi.exportPost"
          :params="formValues" />
      </template>
    </GridTable>
  </PageLayout>
</template>
