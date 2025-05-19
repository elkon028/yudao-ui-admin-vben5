<script lang="ts" setup>
import { useVbenModal } from '@vben/common-ui'

import { SystemTenantPackageApi } from '#/api'
import { DICT_TYPE } from '#/utils'

import { formColumns, gridColumns } from './data'
import TenantPackageForm from './modules/tenant-package-form.vue'

const message = useMessage()

const [GridTable, GridApi, SearchForm, formValues] = useGridTable({
  title: '套餐列表',
  formConfig: {
    columns: formColumns,
    onSubmit: () => {
      GridApi.reload(formValues.value)
    },
  },
  gridConfig: { columns: gridColumns },
  fetchDataApi: SystemTenantPackageApi.getTenantPackagePage,
})

const [FormModal, ModalApi] = useVbenModal({
  connectedComponent: TenantPackageForm,
})

const handleCommand = async (command: string, row?: Recordable) => {
  if (command === 'create') {
    ModalApi.setData({}).open()
  } else if (command === 'update') {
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
</script>
<template>
  <PageLayout>
    <template #header>
      <SearchForm />
    </template>

    <FormModal @success="GridApi.query()" />

    <GridTable>
      <template #toolbar-tools>
        <el-button type="primary" v-access:code="['system:tenant-package:create']" @click="handleCommand('create')">
          <Icon icon="ep:plus" />
          <span>新增套餐</span>
        </el-button>
      </template>
      <template #status="{ row }">
        <DictTag :type="DICT_TYPE.COMMON_STATUS" :value="row.status" />
      </template>
      <template #action="{ row }">
        <el-button
          link
          type="primary"
          v-access:code="['system:tenant-package:update']"
          @click="handleCommand('update', row)">
          <Icon icon="ep:edit" />
          <span>修改</span>
        </el-button>
        <el-button
          link
          type="danger"
          v-access:code="['system:tenant-package:delete']"
          @click="handleCommand('delete', row)">
          <Icon icon="ep:delete" />
          <span>删除</span>
        </el-button>
      </template>
    </GridTable>
  </PageLayout>
</template>
