<script lang="ts" setup>
import type { SystemSocialUser } from '#/api'

import { useVbenModal } from '@vben/common-ui'

import { SystemSocialUserApi } from '#/api'

import { useMainGridColumns, useMainSearchSchema } from './data'
import Detail from './modules/detail.vue'

const [DetailModal, detailModalApi] = useVbenModal({
  connectedComponent: Detail,
  destroyOnClose: true,
})

function onActionClick(command: string, row?: SystemSocialUser.SocialUser) {
  if (command === 'detail') {
    detailModalApi.setData(row).open()
  }
}

const [GridTable, GridApi, SearchForm, formValues] = useGridTable({
  title: '社交用户列表',
  formConfig: {
    schemas: useMainSearchSchema(),
    onSubmit: () => {
      GridApi.reload(formValues.value)
    },
  },
  gridConfig: { columns: useMainGridColumns(onActionClick) },
  fetchDataApi: SystemSocialUserApi.getSocialUserPage,
})
</script>

<template>
  <PageLayout>
    <template #header>
      <SearchForm />
    </template>
    <DetailModal />
    <GridTable table-title="社交用户列表" />
  </PageLayout>
</template>
