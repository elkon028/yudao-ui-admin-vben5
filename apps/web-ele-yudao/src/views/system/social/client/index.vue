<script lang="ts" setup>
import type { SystemSocialClient } from '#/api'

import { useVbenModal } from '@vben/common-ui'

import { SystemSocialClientApi } from '#/api'
import { $t } from '#/locales'

import { useMainGridColumns, useMainSearchSchema } from './data'
import Form from './modules/form.vue'

const message = useMessage()
const [FormModal, FormModalApi] = useVbenModal({
  connectedComponent: Form,
  destroyOnClose: true,
})

/** 表格操作按钮的回调函数 */
const onActionClick = async (command: string, row?: SystemSocialClient.SocialClient) => {
  try {
    if (command === 'create') {
      FormModalApi.setData({}).open()
    } else if (command === 'edit') {
      FormModalApi.setData(row).open()
    } else if (command === 'delete') {
      await message.delConfirm($t('ui.actionMessage.deleteConfirm', [row?.name]))
      await SystemSocialClientApi.deleteSocialClient(row!.id!)
      message.success($t('ui.actionMessage.deleteSuccess', [row!.name]))
      GridApi.query()
    }
  } catch {
    //
  } finally {
    //
  }
}

const [GridTable, GridApi, SearchForm, formValues] = useGridTable({
  title: '社交平台列表',
  formConfig: {
    labelWidth: '85px',
    schemas: useMainSearchSchema(),
    onSubmit: () => {
      GridApi.reload(formValues.value)
    },
  },
  gridConfig: { columns: useMainGridColumns(onActionClick) },
  fetchDataApi: SystemSocialClientApi.getSocialClientPage,
})
</script>

<template>
  <PageLayout>
    <template #header>
      <SearchForm />
    </template>
    <FormModal @success="GridApi.query()" />
    <GridTable table-title="社交平台列表">
      <template #toolbar-tools>
        <ElButton round type="primary" @click="onActionClick('create')" v-access:code="['system:social-client:create']">
          <Icon icon="ep:plus" />
          {{ $t('ui.actionTitle.create', ['社交平台']) }}
        </ElButton>
      </template>
    </GridTable>
  </PageLayout>
</template>
