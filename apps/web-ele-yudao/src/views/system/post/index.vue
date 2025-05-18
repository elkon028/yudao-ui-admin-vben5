<script lang="ts" setup>
import { SystemPostApi } from '#/api'
import { DICT_TYPE } from '#/utils'

import { formColumns, gridColumns } from './data'

const [GridTable, GridApi, SearchForm, formValues] = useGridTable({
  title: '套餐列表',
  formConfig: {
    columns: formColumns,
    onSubmit: () => {
      GridApi.reload(formValues.value)
    },
  },
  gridConfig: { columns: gridColumns },
  fetchDataApi: SystemPostApi.getPostPage,
})

const handleCommand = async (command: string, row: Recordable) => {
  console.log(command, row)
}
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
      <template #action="{ row }">
        <el-button type="primary" link v-access:code="['system:post:update']" @click="handleCommand('update', row)">
          <Icon icon="ep:edit" />修改
        </el-button>
        <el-button type="danger" link v-access:code="['system:post:delete']" @click="handleCommand('delete', row)">
          <Icon icon="ep:delete" />删除
        </el-button>
      </template>
    </GridTable>
  </PageLayout>
</template>
