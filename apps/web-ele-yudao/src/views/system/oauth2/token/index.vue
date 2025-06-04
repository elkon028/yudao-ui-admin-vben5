<script lang="ts" setup>
import { SystemOAuth2TokenApi } from '#/api'
import { $t } from '#/locales'

import { useMainGridColumns, useMainSearchSchema } from './data'

const message = useMessage()

const onActionClick = async (command: string, row?: Recordable) => {
  try {
    if (command === 'delete') {
      await message.delConfirm($t('ui.actionMessage.deleteConfirm', [row?.accessToken]))
      GridApi.setLoading(true)
      await SystemOAuth2TokenApi.deleteOAuth2Token(row?.accessToken)
      message.success($t('ui.actionMessage.operationSuccess'))
      GridApi.query()
    }
  } catch {
    // ignore
  } finally {
    GridApi.setLoading(false)
  }
}

const [GridTable, GridApi, SearchForm, formValues] = useGridTable({
  title: '令牌列表',
  formConfig: {
    labelWidth: 90,
    schemas: useMainSearchSchema(),
    onSubmit: () => {
      GridApi.reload(formValues.value)
    },
  },
  gridConfig: { columns: useMainGridColumns(onActionClick) },
  fetchDataApi: SystemOAuth2TokenApi.getOAuth2TokenPage,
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
