<script lang="ts" setup>
import type { VxeTableGridOptions } from '#/adapter/vxe-table'

import { useVbenModal } from '@vben/common-ui'

import { InfraApiErrorLogApi } from '#/api'
import { InfraApiErrorLogProcessStatusEnum } from '#/utils'

import { useMainGridColumns, useMainSearchSchema } from './data'
import Detail from './modules/detail.vue'

const message = useMessage()

const [DetailModal, DetailModalApi] = useVbenModal({
  connectedComponent: Detail,
  destroyOnClose: true,
})

/** 表格操作按钮的回调函数 */
const onActionClick = async (command: string, row?: Recordable) => {
  try {
    if (command === 'detail') {
      DetailModalApi.setData(row!).open()
    } else if (command === 'done') {
      GridApi.setLoading(true)
      await InfraApiErrorLogApi.updateApiErrorLogStatus(row?.id, InfraApiErrorLogProcessStatusEnum.DONE)
      message.success('处理成功')
      GridApi.query()
    } else if (command === 'ignore') {
      GridApi.setLoading(true)
      await InfraApiErrorLogApi.updateApiErrorLogStatus(row?.id, InfraApiErrorLogProcessStatusEnum.IGNORE)
      message.success('忽略成功')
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
  } as VxeTableGridOptions,
  fetchDataApi: InfraApiErrorLogApi.getApiErrorLogPage,
})
</script>

<template>
  <PageLayout>
    <template #header>
      <SearchForm compact />
    </template>

    <DetailModal @success="GridApi.query()" />

    <GridTable table-title="API 错误日志列表">
      <template #toolbar-tools>
        <GridExportButton
          file-name="API-错误日志列表.xls"
          :code="['infra:api-error-log:export']"
          :api="InfraApiErrorLogApi.exportApiErrorLog"
          :params="formValues" />
      </template>
    </GridTable>
  </PageLayout>
</template>
