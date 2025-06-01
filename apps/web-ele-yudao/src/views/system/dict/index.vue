<script lang="ts" setup>
import { useVbenModal } from '@vben/common-ui'

import { SystemDictTypeApi } from '#/api'
import { useGridTable } from '#/hooks/useGridTable'
import { $t } from '#/locales'

import { useMainGridColumns, useMainSearchSchema } from './data'
import DictDataTable from './modules/dict-data-table.vue'
import TypeForm from './modules/type-form.vue'

const message = useMessage()
const expandTarget = ref()

const onActionClick = async (command: string, row?: Recordable) => {
  try {
    if (command === 'create') {
      typeFormModalApi.setData({}).open()
    } else if (command === 'edit') {
      typeFormModalApi.setData(row).open()
    } else if (command === 'delete') {
      await message.delConfirm($t('ui.actionMessage.deleteConfirm', [row?.name]))
      GridApi.setLoading(true)
      await SystemDictTypeApi.deleteDictType(row?.id)
      message.success($t('ui.actionMessage.operationSuccess'))
      GridApi.query()
    }
  } catch {
    // ignore
  } finally {
    GridApi.setLoading(false)
  }
}

const [TypeFormModal, typeFormModalApi] = useVbenModal({
  connectedComponent: TypeForm,
  destroyOnClose: true,
})

const [GridTable, GridApi, SearchForm, formValues] = useGridTable({
  title: '字典列表',
  formConfig: {
    schemas: useMainSearchSchema(),
    onSubmit: () => {
      GridApi.reload(formValues.value)
    },
  },
  gridConfig: {
    columns: useMainGridColumns(onActionClick),
    keepSource: true,
    expandConfig: {
      accordion: true,
      trigger: 'cell',
    },
  },
  gridEvents: {
    toggleRowExpand: ({ $event }) => {
      expandTarget.value = $event.target
    },
  },
  fetchDataApi: SystemDictTypeApi.getDictTypePage,
})
</script>

<template>
  <PageLayout>
    <template #header>
      <SearchForm />
    </template>
    <TypeFormModal @success="GridApi.query()" />
    <GridTable>
      <template #toolbar-tools>
        <el-button round type="primary" v-access:code="['system:dict:create']" @click="onActionClick('create')">
          <Icon icon="ep:plus" />
          <span>新增字典</span>
        </el-button>
        <GridExportButton
          file-name="字典列表.xls"
          :code="['system:dict:export']"
          :api="SystemDictTypeApi.exportDictType"
          :params="formValues" />
      </template>
      <template #expand_content="{ row }">
        <DictDataTable
          :dict-type="row.type"
          :expand-target="expandTarget"
          @contract="GridApi.grid.setAllRowExpand(false)" />
      </template>
    </GridTable>
  </PageLayout>
</template>
