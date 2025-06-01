<script lang="ts" setup>
import type { VxeTableGridOptions } from '#/adapter/vxe-table'

import { useVbenModal } from '@vben/common-ui'

import { InfraApiAccessLogApi } from '#/api'

import { useMainGridColumns, useMainSearchSchema } from './data'
import Detail from './modules/detail.vue'

const [DetailModal, DetailModalApi] = useVbenModal({
  connectedComponent: Detail,
  destroyOnClose: true,
})

/** 表格操作按钮的回调函数 */
const onActionClick = async (command: string, row?: Recordable) => {
  try {
    if (command === 'detail') {
      DetailModalApi.setData(row!).open()
    }
  } catch {
    //
  } finally {
    GridApi.setLoading(false, null)
  }
}

const [GridTable, GridApi, SearchForm, formValues] = useGridTable({
  formConfig: {
    schemas: useMainSearchSchema(),
    onSubmit: () => {
      GridApi.reload(formValues.value)
    },
  },
  gridConfig: {
    columns: useMainGridColumns(onActionClick),
  } as VxeTableGridOptions,
  fetchDataApi: InfraApiAccessLogApi.getApiAccessLogPage,
})
</script>

<template>
  <PageLayout>
    <template #header>
      <SearchForm compact />
    </template>

    <DetailModal @success="GridApi.query()" />

    <GridTable table-title="API 访问日志列表">
      <template #toolbar-tools>
        <GridExportButton
          file-name="API-访问日志列表.xls"
          :code="['infra:api-access-log:export']"
          :api="InfraApiAccessLogApi.exportApiAccessLog"
          :params="formValues" />
      </template>
    </GridTable>
  </PageLayout>
</template>
