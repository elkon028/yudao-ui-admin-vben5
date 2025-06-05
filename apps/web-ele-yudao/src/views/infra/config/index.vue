<script lang="ts" setup>
import { useVbenModal } from '@vben/common-ui'

import { InfraConfigApi } from '#/api'
import { $t } from '#/locales'

import { useMainGridColumns, useMainSearchSchema } from './data'
import Form from './modules/form.vue'

const message = useMessage()

const [FormModal, FormModalApi] = useVbenModal({
  connectedComponent: Form,
  destroyOnClose: true,
})

/** 表格操作按钮的回调函数 */
const onActionClick = async (command: string, row?: Recordable) => {
  try {
    if (command === 'create') {
      FormModalApi.setData({}).open()
    } else if (command === 'edit') {
      FormModalApi.setData(row!).open()
    } else if (command === 'delete') {
      await message.delConfirm(`您确定要删除 ${row!.name} 配置吗？`)
      GridApi.setLoading(true, $t('ui.actionMessage.deleting', [row!.name]))
      await InfraConfigApi.deleteConfig(row!.id)
      message.success($t('ui.actionMessage.deleteSuccess', [row!.name]))
      GridApi.query()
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
  },
  fetchDataApi: InfraConfigApi.getConfigPage,
})
</script>

<template>
  <PageLayout>
    <template #header>
      <SearchForm />
    </template>
    <FormModal @success="GridApi.query()" />
    <GridTable table-title="参数列表">
      <template #toolbar-tools>
        <ElButton round type="primary" @click="onActionClick('create')" v-access:code="['infra:config:create']">
          <Icon icon="ep:plus" />
          {{ $t('ui.actionTitle.create', ['参数']) }}
        </ElButton>
        <GridExportButton
          file-name="参数配置.xls"
          :code="['infra:config:export']"
          :api="InfraConfigApi.exportConfig"
          :params="formValues" />
      </template>
    </GridTable>
  </PageLayout>
</template>
