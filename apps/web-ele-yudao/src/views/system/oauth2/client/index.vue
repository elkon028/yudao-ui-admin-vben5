<script lang="ts" setup>
import { useVbenModal } from '@vben/common-ui'

import { SystemOAuth2ClientApi } from '#/api'
import { $t } from '#/locales'

import { useMainGridColumns, useMainSearchSchema } from './data'
import Form from './modules/form.vue'

const message = useMessage()

const onActionClick = async (command: string, row?: Recordable) => {
  try {
    if (command === 'create') {
      FormModalApi.setData({}).open()
    } else if (command === 'edit') {
      FormModalApi.setData(row).open()
    } else if (command === 'delete') {
      await message.delConfirm($t('ui.actionMessage.deleteConfirm', [row?.name]))
      GridApi.setLoading(true)
      await SystemOAuth2ClientApi.deleteOAuth2Client(row?.id)
      message.success($t('ui.actionMessage.operationSuccess'))
      GridApi.query()
    }
  } catch {
    // ignore
  } finally {
    GridApi.setLoading(false)
  }
}

const [FormModal, FormModalApi] = useVbenModal({
  connectedComponent: Form,
  destroyOnClose: true,
})

const [GridTable, GridApi, SearchForm, formValues] = useGridTable({
  title: 'OAuth2 客户端列表',
  formConfig: {
    schemas: useMainSearchSchema(),
    onSubmit: () => {
      GridApi.reload(formValues.value)
    },
  },
  gridConfig: { columns: useMainGridColumns(onActionClick) },
  fetchDataApi: SystemOAuth2ClientApi.getOAuth2ClientPage,
})
</script>
<template>
  <PageLayout>
    <template #header>
      <SearchForm />
    </template>
    <FormModal @success="GridApi.query()" />
    <GridTable>
      <template #toolbar-tools>
        <el-button
          round
          type="primary"
          v-access:code="['system:oauth2-client:create']"
          @click="onActionClick('create')">
          <Icon icon="ep:plus" />
          <span>{{ $t('ui.actionTitle.create', [' OAuth2.0 客户端']) }}</span>
        </el-button>
      </template>
    </GridTable>
  </PageLayout>
</template>
