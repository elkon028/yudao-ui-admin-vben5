<script lang="ts" setup>
import { useVbenModal } from '@vben/common-ui'

import { SystemSmsChannelApi } from '#/api'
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
      await SystemSmsChannelApi.deleteSmsChannel(row?.id)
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
  title: '短信渠道列表',
  formConfig: {
    schemas: useMainSearchSchema(),
    onSubmit: () => {
      GridApi.reload(formValues.value)
    },
  },
  gridConfig: { columns: useMainGridColumns(onActionClick) },
  fetchDataApi: SystemSmsChannelApi.getSmsChannelPage,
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
        <ElButton round type="primary" @click="onActionClick('create')" v-access:code="['system:sms-channel:create']">
          <Icon icon="ep:plus" />
          <span>{{ $t('ui.actionTitle.create', ['短信渠道']) }}</span>
        </ElButton>
        <GridExportButton
          file-name="短信渠道.xls"
          :code="['system:sms-channel:export']"
          :api="SystemSmsChannelApi.exportSmsChannel"
          :params="formValues" />
      </template>
    </GridTable>
  </PageLayout>
</template>
