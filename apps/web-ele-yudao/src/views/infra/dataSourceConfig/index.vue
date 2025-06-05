<script lang="ts" setup>
import type { VxeTableGridOptions } from '#/adapter/vxe-table'

import { useVbenModal } from '@vben/common-ui'

import { InfraDataSourceConfigApi } from '#/api'

import { useMainGridColumns } from './data'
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
    } else if (command === 'edid') {
      FormModalApi.setData(row!).open()
    } else if (command === 'delete') {
      await message.confirm('是否确认删除该数据源？')
      GridApi.setLoading(true)
      await InfraDataSourceConfigApi.deleteDataSourceConfig(row?.id)
      message.success('忽略成功')
      GridApi.query()
    }
  } catch {
    //
  } finally {
    GridApi.setLoading(false, null)
  }
}

const [GridTable, GridApi] = useGridTable({
  gridConfig: {
    columns: useMainGridColumns(onActionClick),
    proxyConfig: {
      response: {
        list: '',
      },
    },
    pagerConfig: {
      enabled: false,
    },
  } as VxeTableGridOptions,
  fetchDataApi: InfraDataSourceConfigApi.getDataSourceConfigList,
})
</script>

<template>
  <PageLayout>
    <FormModal @success="GridApi.query()" />

    <GridTable table-title="数据源列表">
      <template #toolbar-tools>
        <ElButton
          round
          type="primary"
          @click="onActionClick('create')"
          v-access:code="['infra:data-source-config:create']">
          <Icon icon="ep:plus" />
          {{ $t('ui.actionTitle.create', ['数据源']) }}
        </ElButton>
      </template>
    </GridTable>
  </PageLayout>
</template>
