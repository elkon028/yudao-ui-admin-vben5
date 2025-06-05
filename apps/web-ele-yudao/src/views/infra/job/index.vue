<script lang="ts" setup>
import { useVbenModal } from '@vben/common-ui'

import { InfraJobApi } from '#/api'
import { $t } from '#/locales'
import { InfraJobStatusEnum } from '#/utils'

import { useMainGridColumns, useMainSearchSchema } from './data'
import Detail from './modules/detail.vue'
import Form from './modules/form.vue'
import Logs from './modules/logs.vue'

const message = useMessage()

const [FormModal, FormModalApi] = useVbenModal({
  connectedComponent: Form,
  destroyOnClose: true,
})

const [DetailModal, DetailModalApi] = useVbenModal({
  connectedComponent: Detail,
  destroyOnClose: true,
})

const [LogsModal, LogsModalApi] = useVbenModal({
  connectedComponent: Logs,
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
      await message.delConfirm(`您确定要删除 ${row!.name} 定时任务吗？`)
      GridApi.setLoading(true, $t('ui.actionMessage.deleting', [row!.name]))
      await InfraJobApi.deleteJob(row!.id)
      message.success($t('ui.actionMessage.deleteSuccess', [row!.name]))
      GridApi.query()
    } else if (command === 'detail') {
      DetailModalApi.setData(row!).open()
    } else if (command === 'update-status' && row) {
      const status = row.status === InfraJobStatusEnum.STOP ? InfraJobStatusEnum.NORMAL : InfraJobStatusEnum.STOP
      const statusText = status === InfraJobStatusEnum.NORMAL ? '启用' : '停用'
      await message.confirm(`您确定要${statusText} ${row.name} 定时任务吗？`)
      GridApi.setLoading(true)
      await InfraJobApi.updateJobStatus(row.id, status)
      message.success($t('ui.actionMessage.operationSuccess'))
      GridApi.query()
    } else if (command === 'trigger' && row) {
      await message.confirm(`确定执行一次 ${row.name} 吗？`)
      GridApi.setLoading(true)
      await InfraJobApi.runJob(row.id)
      message.success($t('ui.actionMessage.operationSuccess'))
      GridApi.query()
    } else if (command === 'logs') {
      LogsModalApi.setData(row || {}).open()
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
  fetchDataApi: InfraJobApi.getJobPage,
})
</script>

<template>
  <PageLayout>
    <template #header>
      <SearchForm />
    </template>
    <FormModal @success="GridApi.query()" />
    <DetailModal />
    <LogsModal />

    <GridTable table-title="任务列表">
      <template #toolbar-tools>
        <ElButton round type="primary" @click="onActionClick('create')" v-access:code="['infra:config:create']">
          <Icon icon="ep:plus" />
          <span>{{ $t('ui.actionTitle.create', ['任务']) }}</span>
        </ElButton>
        <ElButton round type="primary" @click="onActionClick('logs')" v-access:code="['infra:job:query']">
          <Icon icon="carbon:update-now" />
          <span>执行日志</span>
        </ElButton>
        <GridExportButton
          file-name="定时任务.xls"
          :code="['infra:job:export']"
          :api="InfraJobApi.exportJob"
          :params="formValues" />
      </template>
    </GridTable>
  </PageLayout>
</template>
