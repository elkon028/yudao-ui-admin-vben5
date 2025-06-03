<script lang="ts" setup>
import type { InfraCodegen } from '#/api'

import { useVbenModal } from '@vben/common-ui'

import { InfraCodegenApi } from '#/api'
import { $t } from '#/locales'

import { useImportTableColumns, useImportTableFormSchemas } from '../data'

/** 定义组件事件 */
const emits = defineEmits(['success'])

const message = useMessage()

const formData = reactive<InfraCodegen.CodegenCreateListReqVO>({
  dataSourceConfigId: 0,
  tableNames: [], // 已选择的表列表
})

/** 表格实例 */
const [GridTable, GridApi, SearchForm, formValues] = useGridTable({
  formConfig: {
    labelWidth: 60,
    schemas: useImportTableFormSchemas(),
    onSubmit: () => {
      GridApi.reload(formValues.value)
    },
  },
  gridConfig: {
    columns: useImportTableColumns(),
    pagerConfig: { enabled: false },
    toolbarConfig: { enabled: false },
  },
  gridEvents: {
    checkboxChange: ({ records }: { records: InfraCodegen.DatabaseTable[] }) => {
      formData.tableNames = records.map((item) => item.name)
    },
  },
  fetchDataApi: async (params: Recordable) => {
    if (params.dataSourceConfigId === undefined) {
      params.dataSourceConfigId = 0
    }

    return await InfraCodegenApi.getSchemaTableList(params)
  },
})

/** 模态框实例 */
const [Modal, ModalApi] = useVbenModal({
  title: '导入表',
  class: 'w-1/2 h-[80%]',
  draggable: true,
  onConfirm: async () => {
    if (formData?.dataSourceConfigId === undefined) {
      return message.error('请选择数据源')
    }

    if (formData.tableNames.length === 0) {
      return message.error('请选择需要导入的表')
    }

    try {
      ModalApi.lock()
      await InfraCodegenApi.createCodegenList(formData)
      await ModalApi.close()
      emits('success')
      message.success($t('ui.actionMessage.operationSuccess'))
    } finally {
      ModalApi.unlock()
    }
  },
})
</script>

<template>
  <Modal>
    <div class="flex h-full flex-col">
      <SearchForm compact :padding="[0, 16, 5]" margin-bottom="0" :reset="false" />
      <GridTable class="flex-auto" />
    </div>
  </Modal>
</template>
