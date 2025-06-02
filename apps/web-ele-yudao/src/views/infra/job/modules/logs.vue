<script lang="ts" setup>
import type { InfraJob } from '#/api'

import { useVbenModal } from '@vben/common-ui'

import { InfraJobLogApi } from '#/api'

import { useLogsGridColumns, useLogsSearchSchema } from '../data'
import JobLogDetail from './log-detail.vue'

const jobRow = ref<InfraJob.Job>()

const [Modal, ModalApi] = useVbenModal({
  footer: false,
  draggable: true,
  fullscreen: true,
  onOpenChange(isOpen: boolean) {
    if (isOpen) {
      jobRow.value = ModalApi.getData<InfraJob.Job>()
    }
  },
  onOpened: async () => {
    await GridApi.reload({ id: jobRow.value?.id })
  },
})

const [DetailModal, DetailModalApi] = useVbenModal({
  connectedComponent: JobLogDetail,
  destroyOnClose: true,
})

/** 表格操作按钮的回调函数 */
const onActionClick = async (command: string, row?: Recordable) => {
  if (command === 'detail') {
    DetailModalApi.setData(row!).open()
  }
}

const [GridTable, GridApi, SearchForm, formValues] = useGridTable({
  formConfig: {
    totalCols: 5,
    compact: true,
    schemas: useLogsSearchSchema(),
    onSubmit: () => {
      GridApi.reload(formValues.value)
    },
  },
  gridConfig: {
    columns: useLogsGridColumns(onActionClick),
    proxyConfig: { autoLoad: false },
  },
  fetchDataApi: InfraJobLogApi.getJobLogPage,
})
</script>

<template>
  <Modal title="调试日志" content-class="p-0" class="size-[80%]">
    <DetailModal />
    <el-container class="size-full">
      <el-header class="!h-auto !p-0">
        <SearchForm border margin-bottom="0" />
      </el-header>
      <el-main class="!min-h-0 !overflow-hidden !p-0">
        <GridTable table-title="日志列表">
          <template #toolbar-tools>
            <GridExportButton
              file-name="调试日志.xls"
              :code="['infra:job:export']"
              :api="InfraJobLogApi.exportJobLog"
              :params="formValues" />
          </template>
        </GridTable>
      </el-main>
    </el-container>
  </Modal>
</template>
