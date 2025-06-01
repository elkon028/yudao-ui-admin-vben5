<script lang="ts" setup>
import type { InfraDataSourceConfig } from '#/api'

import { useVbenModal } from '@vben/common-ui'

import { InfraCodegenApi, InfraDataSourceConfigApi } from '#/api'
import { useGridTable } from '#/hooks/useGridTable'
import { $t } from '#/locales'
import { downloadFileFromBlobPart } from '#/utils'

import { useMainGridColumns, useMainSearchSchema } from './data'
import CodeEdit from './modules/code-edit.vue'
import CodePreview from './modules/code-preview.vue'
import ImportTable from './modules/import-table.vue'

const message = useMessage()

const [ImportModal, ImportModalApi] = useVbenModal({
  connectedComponent: ImportTable,
  destroyOnClose: true,
})

const [EditModal, EditModalApi] = useVbenModal({
  connectedComponent: CodeEdit,
  destroyOnClose: true,
})

const [PreviewModal, PreviewModalApi] = useVbenModal({
  connectedComponent: CodePreview,
  destroyOnClose: true,
})

// 数据源列表
const dataSource = ref<InfraDataSourceConfig.DataSourceConfig[]>([])
onMounted(async () => {
  dataSource.value = await InfraDataSourceConfigApi.getDataSourceConfigList()
})

const onActionClick = async (command: string, row?: Recordable) => {
  try {
    if (command === 'create') {
      ImportModalApi.setData({}).open()
    } else if (command === 'delete') {
      await message.delConfirm(`您确定要删除 ${row!.tableName} 表生成配置吗？`)
      GridApi.setLoading(true, $t('ui.actionMessage.deleting', [row!.tableName]))
      await InfraCodegenApi.deleteCodegenTable(row!.id)
      message.success($t('ui.actionMessage.deleteSuccess', [row!.tableName]))
    } else if (command === 'edit') {
      EditModalApi.setData(row).open()
    } else if (command === 'sync') {
      await message.delConfirm(`您确定要同步 ${row!.tableName} 表字段配置吗？`)
      GridApi.setLoading(true, $t('ui.actionMessage.updating', [row!.tableName]))
      await InfraCodegenApi.syncCodegenFromDB(row!.id)
      message.success($t('ui.actionMessage.updateSuccess', [row!.tableName]))
    } else if (command === 'preview') {
      PreviewModalApi.setData(row).open()
    } else if (command === 'download') {
      GridApi.setLoading(true, $t('ui.actionMessage.downloading', [row!.tableName]))
      const blob = await InfraCodegenApi.downloadCodegen(row!.id)
      downloadFileFromBlobPart({ source: blob, fileName: `codegen-${row!.className}.zip` })
    }
  } catch {
    //
  } finally {
    GridApi.setLoading(false, null)
  }
}

const [GridTable, GridApi, SearchForm, formValues] = useGridTable({
  title: '代码生成列表',
  formConfig: {
    schemas: useMainSearchSchema(),
    onSubmit: () => {
      GridApi.reload(formValues.value)
    },
  },
  gridConfig: { columns: useMainGridColumns(onActionClick) },
  fetchDataApi: InfraCodegenApi.getCodegenTablePage,
})
</script>

<template>
  <PageLayout>
    <template #header>
      <SearchForm />
    </template>
    <PreviewModal />
    <ImportModal @success="GridApi.query()" />
    <EditModal @success="GridApi.query()" />
    <GridTable>
      <template #toolbar-tools>
        <el-button round type="primary" v-access:code="['infra:codegen:create']" @click="onActionClick('create')">
          <Icon icon="ep:plus" />
          <span>新增</span>
        </el-button>
      </template>
      <template #dataSource="{ row }">
        {{ dataSource.find((config) => config.id === row.dataSourceConfigId)?.name }}
      </template>
    </GridTable>
  </PageLayout>
</template>
