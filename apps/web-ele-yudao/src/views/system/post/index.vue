<script lang="ts" setup>
import { useVbenModal } from '@vben/common-ui'

import { SystemPostApi } from '#/api'
import { $t } from '#/locales'

import { useMainSearchSchema, useMainGridColumns } from './data'
import PostForm from './modules/post-form.vue'

const message = useMessage()

const onActionClick = async (command: string, row?: Recordable) => {
  try {
    if (command === 'create') {
      formModalApi.setData({}).open()
    } else if (command === 'edit') {
      formModalApi.setData(row).open()
    } else if (command === 'delete') {
      await message.delConfirm($t('ui.actionMessage.deleteConfirm', [row?.name]))
      GridApi.setLoading(true)
      await SystemPostApi.deletePost(row?.id)
      message.success($t('ui.actionMessage.operationSuccess'))
      GridApi.query()
    }
  } finally {
    GridApi.setLoading(false)
  }
}

const [FormModal, formModalApi] = useVbenModal({
  connectedComponent: PostForm,
  destroyOnClose: true,
})

const [GridTable, GridApi, SearchForm, formValues] = useGridTable({
  title: '岗位列表',
  formConfig: {
    schemas: useMainSearchSchema(),
    onSubmit: () => {
      GridApi.reload(formValues.value)
    },
  },
  gridConfig: { columns: useMainGridColumns(onActionClick) },
  fetchDataApi: SystemPostApi.getPostPage,
})
</script>
<template>
  <PageLayout>
    <template #header>
      <SearchForm />
    </template>
    <FormModal @success="GridApi.query()" />
    <GridTable>
      <template #toolbar-tools>
        <el-button round type="primary" v-access:code="['system:post:create']" @click="onActionClick('create')">
          <Icon icon="ep:plus" />
          <span>新增岗位</span>
        </el-button>
        <GridExportButton
          file-name="岗位列表.xls"
          :code="['system:post:export']"
          :api="SystemPostApi.exportPost"
          :params="formValues" />
      </template>
    </GridTable>
  </PageLayout>
</template>
