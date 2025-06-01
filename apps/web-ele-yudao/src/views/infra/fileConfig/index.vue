<script lang="ts" setup>
import { useVbenModal } from '@vben/common-ui'
import { openWindow } from '@vben/utils'

import { InfraFileConfigApi } from '#/api/infra/file-config'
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
      await message.delConfirm(`您确定要删除配置 ${row!.name} 吗？`)
      GridApi.setLoading(true, $t('ui.actionMessage.deleting', [row!.name]))
      await InfraFileConfigApi.deleteFileConfig(row!.id)
      message.success($t('ui.actionMessage.deleteSuccess', [row!.name]))
      GridApi.query()
    } else if (command === 'master') {
      await message.delConfirm(`您确定要将 ${row!.name} 设为主配置吗？`)
      GridApi.setLoading(true)
      await InfraFileConfigApi.updateFileConfigMaster(row!.id)
      message.success('操作成功')
      GridApi.query()
    } else if (command === 'test') {
      GridApi.setLoading(true)
      await InfraFileConfigApi.testFileConfig(row!.id)
      const response = await message.confirm('测试成功', '测试结果')
      openWindow(response)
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
  fetchDataApi: InfraFileConfigApi.getFileConfigPage,
})
</script>

<template>
  <PageLayout>
    <template #header>
      <SearchForm compact />
    </template>
    <FormModal @success="GridApi.query()" />
    <GridTable table-title="文件配置列表">
      <template #toolbar-tools>
        <ElButton type="primary" @click="onActionClick('create')" v-access:code="['infra:file-config:create']">
          <Icon icon="ep:plus" />
          {{ $t('ui.actionTitle.create', ['文件配置']) }}
        </ElButton>
      </template>
    </GridTable>
  </PageLayout>
</template>
