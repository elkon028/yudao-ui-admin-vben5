<script lang="ts" setup>
import { useVbenModal } from '@vben/common-ui'

import { SystemNotifyMessageApi } from '#/api'

import { useMainGridColumns, useMainSearchSchema } from './data'
import Detail from './modules/detail.vue'

const message = useMessage()

const checkedKeys = ref<number[]>([])

const [DetailModal, DetailModalApi] = useVbenModal({
  connectedComponent: Detail,
  destroyOnClose: true,
})

const onActionClick = async (command: string, row?: Recordable) => {
  try {
    if (command === 'detail') {
      DetailModalApi.setData(row).open()
    } else if (command === 'read') {
      await message.confirm(`确认标记该消息为已读吗？`)
      GridApi.setLoading(true)
      await SystemNotifyMessageApi.updateNotifyMessageRead([row?.id])
      GridApi.query()
      message.success('标记已读成功')
    } else if (command === 'mark-read') {
      await message.confirm(`已选中 ${checkedKeys.value.length} 条消息，确认标记为已读吗？`)
      GridApi.setLoading(true)
      await SystemNotifyMessageApi.updateNotifyMessageRead(checkedKeys.value)
      GridApi.query()
      message.success('标记已读成功')
    } else if (command === 'mark-all-read') {
      await message.confirm('确认全部标记为已读吗？')
      GridApi.setLoading(true)
      await SystemNotifyMessageApi.updateAllNotifyMessageRead()
      GridApi.reload(formValues.value)
      message.success('全部标记已读成功')
    }
  } catch {
    // ignore
  } finally {
    GridApi.setLoading(false)
  }
}

const [GridTable, GridApi, SearchForm, formValues] = useGridTable({
  title: '我的站内信',
  formConfig: {
    schemas: useMainSearchSchema(),
    onSubmit: () => {
      GridApi.reload(formValues.value)
    },
  },
  gridConfig: {
    columns: useMainGridColumns(onActionClick),
    checkboxConfig: {
      checkMethod: ({ row }) => {
        return !row.readStatus
      },
    },
  },
  fetchDataApi: SystemNotifyMessageApi.getMyNotifyMessagePage,
  gridEvents: {
    checkboxAll: () => {
      checkedKeys.value = GridApi.grid.getCheckboxRecords().map((row) => row.id)
    },
    checkboxChange: () => {
      checkedKeys.value = GridApi.grid.getCheckboxRecords().map((row) => row.id)
    },
  },
})
</script>
<template>
  <PageLayout>
    <template #header>
      <SearchForm />
    </template>
    <DetailModal />
    <GridTable>
      <template #toolbar-tools>
        <ElButton round type="primary" :disabled="checkedKeys.length === 0" @click="onActionClick('mark-read')">
          ({{ checkedKeys.length }})标记已读
        </ElButton>
        <ElButton type="primary" @click="onActionClick('mark-all-read')"> 全部已读 </ElButton>
      </template>
    </GridTable>
  </PageLayout>
</template>
