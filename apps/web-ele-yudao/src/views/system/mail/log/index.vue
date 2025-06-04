<script lang="ts" setup>
import { useVbenModal } from '@vben/common-ui'

import { SystemMailLogApi } from '#/api'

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
  title: '邮件日志列表',
  formConfig: {
    schemas: useMainSearchSchema(),
    onSubmit: () => {
      GridApi.reload(formValues.value)
    },
  },
  gridConfig: { columns: useMainGridColumns(onActionClick) },
  fetchDataApi: SystemMailLogApi.getMailLogPage,
})
</script>
<template>
  <PageLayout>
    <template #header>
      <SearchForm />
    </template>
    <DetailModal />
    <GridTable />
  </PageLayout>
</template>
