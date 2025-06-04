<script lang="ts" setup>
import { useVbenModal } from '@vben/common-ui'

import { SystemLoginLogApi } from '#/api'

import { useMainGridColumns, useMainSearchSchema } from './data'
import Detail from './modules/detail.vue'

const [DetailModal, DetailModalApi] = useVbenModal({
  connectedComponent: Detail,
  destroyOnClose: true,
})

const onActionClick = async (command: string, row?: Recordable) => {
  try {
    if (command === 'detail') {
      DetailModalApi.setData(row).open()
    }
  } catch {
    // ignore
  } finally {
    GridApi.setLoading(false)
  }
}

const [GridTable, GridApi, SearchForm, formValues] = useGridTable({
  title: '登录日志列表',
  formConfig: {
    schemas: useMainSearchSchema(),
    onSubmit: () => {
      GridApi.reload(formValues.value)
    },
  },
  gridConfig: { columns: useMainGridColumns(onActionClick) },
  fetchDataApi: SystemLoginLogApi.getLoginLogPage,
})
</script>
<template>
  <PageLayout>
    <template #header>
      <SearchForm />
    </template>
    <DetailModal />
    <GridTable>
      <template #toolbar-tools>
        <GridExportButton
          file-name="登录日志.xls"
          :code="['system:operate-log:export']"
          :api="SystemLoginLogApi.exportLoginLog"
          :params="formValues" />
      </template>
    </GridTable>
  </PageLayout>
</template>
