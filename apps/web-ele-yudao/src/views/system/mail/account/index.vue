<script lang="ts" setup>
import { useVbenModal } from '@vben/common-ui'

import { SystemMailAccountApi } from '#/api'
import { $t } from '#/locales'

import { useMainGridColumns, useMainSearchSchema } from './data'
import Form from './modules/form.vue'

const message = useMessage()

const [FormModal, FormModalApi] = useVbenModal({
  connectedComponent: Form,
  destroyOnClose: true,
})

const onActionClick = async (command: string, row?: Recordable) => {
  try {
    if (command === 'create') {
      FormModalApi.setData({}).open()
    } else if (command === 'edit') {
      FormModalApi.setData(row).open()
    } else if (command === 'delete') {
      await message.delConfirm($t('ui.actionMessage.deleteConfirm', [row?.title]))
      GridApi.setLoading(true)
      await SystemMailAccountApi.deleteMailAccount(row?.id)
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
  title: '邮箱账号列表',
  formConfig: {
    schemas: useMainSearchSchema(),
    onSubmit: () => {
      GridApi.reload(formValues.value)
    },
  },
  gridConfig: { columns: useMainGridColumns(onActionClick) },
  fetchDataApi: SystemMailAccountApi.getMailAccountPage,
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
        <ElButton round type="primary" @click="onActionClick('create')" v-access:code="['system:mail-account:create']">
          <Icon icon="ep:plus" />
          <span>{{ $t('ui.actionTitle.create', ['邮箱账号']) }}</span>
        </ElButton>
      </template>
    </GridTable>
  </PageLayout>
</template>
