<script lang="ts" setup>
import { useVbenModal } from '@vben/common-ui'

import { SystemTenantPackageApi } from '#/api'

import { useMainGridColumns, useMainSearchSchema } from './data'
import TenantPackageForm from './modules/tenant-package-form.vue'

const message = useMessage()

const [FormModal, ModalApi] = useVbenModal({
  connectedComponent: TenantPackageForm,
})

const onActionClick = async (command: string, row?: Recordable) => {
  if (command === 'create') {
    ModalApi.setData({}).open()
  } else if (command === 'edit') {
    ModalApi.setData(row).open()
  } else if (command === 'delete') {
    try {
      await message.delConfirm()
      await SystemTenantPackageApi.deleteTenantPackage(row!.id)
      GridApi.grid.remove(row)
      message.success('删除成功')
    } catch {}
  }
}
const [GridTable, GridApi, SearchForm, formValues] = useGridTable({
  title: '套餐列表',
  formConfig: {
    schemas: useMainSearchSchema(),
    onSubmit: () => {
      GridApi.reload(formValues.value)
    },
  },
  gridConfig: { columns: useMainGridColumns(onActionClick) },
  fetchDataApi: SystemTenantPackageApi.getTenantPackagePage,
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
        <el-button
          round
          type="primary"
          v-access:code="['system:tenant-package:create']"
          @click="onActionClick('create')">
          <Icon icon="ep:plus" />
          <span>新增套餐</span>
        </el-button>
      </template>
    </GridTable>
  </PageLayout>
</template>
