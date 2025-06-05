<script lang="ts" setup>
import { useVbenModal } from '@vben/common-ui'

import { SystemNotifyTemplateApi } from '#/api'
import { $t } from '#/locales'

import { useMainGridColumns, useMainSearchSchema } from './data'
import Form from './modules/form.vue'
import SendForm from './modules/send-form.vue'

const message = useMessage()

const [FormModal, FormModalApi] = useVbenModal({
  connectedComponent: Form,
  destroyOnClose: true,
})

const [SendModal, SendModalApi] = useVbenModal({
  connectedComponent: SendForm,
  destroyOnClose: true,
})

const onActionClick = async (command: string, row?: Recordable) => {
  try {
    if (command === 'send') {
      SendModalApi.setData(row).open()
    } else if (command === 'create') {
      FormModalApi.setData({}).open()
    } else if (command === 'edit') {
      FormModalApi.setData(row).open()
    } else if (command === 'delete') {
      await message.delConfirm($t('ui.actionMessage.deleteConfirm', [row?.name]))
      GridApi.setLoading(true)
      await SystemNotifyTemplateApi.deleteNotifyTemplate(row?.id)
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
  title: '站内信模板列表',
  formConfig: {
    schemas: useMainSearchSchema(),
    onSubmit: () => {
      GridApi.reload(formValues.value)
    },
  },
  gridConfig: { columns: useMainGridColumns(onActionClick) },
  fetchDataApi: SystemNotifyTemplateApi.getNotifyTemplatePage,
})
</script>
<template>
  <PageLayout>
    <template #header>
      <SearchForm />
    </template>

    <FormModal @success="GridApi.query()" />
    <SendModal />

    <GridTable>
      <template #toolbar-tools>
        <ElButton
          round
          type="primary"
          @click="onActionClick('create')"
          v-access:code="['system:notify-template:create']">
          <Icon icon="ep:plus" />
          <span>{{ $t('ui.actionTitle.create', ['站内信模板']) }}</span>
        </ElButton>
        <GridExportButton
          file-name="站内信模板.xls"
          :code="['system:notify-template:export']"
          :api="SystemNotifyTemplateApi.exportNotifyTemplate"
          :params="formValues" />
      </template>
    </GridTable>
  </PageLayout>
</template>
