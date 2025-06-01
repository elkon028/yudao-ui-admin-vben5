<script lang="ts" setup>
import { SystemRoleApi } from '#/api'

import { useMainGridColumns, useMainSearchSchema } from './data'

const onActionClick = async (command: string, row?: Recordable) => {
  console.log(command, row)
}

const [GridTable, GridApi, SearchForm, formValues] = useGridTable({
  title: '角色列表',
  formConfig: {
    schemas: useMainSearchSchema(),
    onSubmit: () => {
      GridApi.reload(formValues.value)
    },
  },
  gridConfig: { columns: useMainGridColumns(onActionClick) },
  fetchDataApi: SystemRoleApi.getRolePage,
})
</script>
<template>
  <PageLayout>
    <template #header>
      <SearchForm />
    </template>
    <GridTable>
      <template #toolbar-tools>
        <el-button round type="primary" v-access:code="['system:role:create']" @click="onActionClick('create')">
          <Icon icon="ep:plus" />
          <span>新增角色</span>
        </el-button>
        <GridExportButton
          file-name="角色列表.xls"
          :code="['system:role:export']"
          :api="SystemRoleApi.exportRole"
          :params="formValues" />
      </template>
    </GridTable>
  </PageLayout>
</template>
