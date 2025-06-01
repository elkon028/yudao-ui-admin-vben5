<script lang="ts" setup>
import { BpmFormApi } from '#/api'

import { useMainGridColumns, useMainSearchSchema } from './data'

const onActionClick = async (command: string, row?: Recordable) => {
  try {
    console.log(command, row)
  } finally {
    GridApi.setLoading(false)
  }
}

const [GridTable, GridApi] = useGridTable({
  title: '表单列表',
  formConfig: { schemas: useMainSearchSchema() },
  gridConfig: {
    columns: useMainGridColumns(onActionClick),
  },
  fetchDataApi: BpmFormApi.getFormPage,
})
</script>
<template>
  <PageLayout>
    <GridTable>
      <template #toolbar-tools>
        <el-button round type="primary" v-access:code="['bpm:form:create']" @click="onActionClick('create')">
          <Icon icon="ep:plus" />
          <span>新增表单</span>
        </el-button>
      </template>
    </GridTable>
  </PageLayout>
</template>
