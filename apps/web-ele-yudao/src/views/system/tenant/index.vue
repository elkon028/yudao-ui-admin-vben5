<script lang="ts" setup>
import type { SystemTenantPackage } from '#/api'

import { useVbenModal } from '@vben/common-ui'

import { SystemTenantApi, SystemTenantPackageApi } from '#/api'

import { useMainSearchSchema, useMainGridColumns } from './data'
import TenantForm from './modules/tenant-form.vue'

const message = useMessage()

const packageList = ref<SystemTenantPackage.TenantPackage[]>([])
onMounted(async () => {
  packageList.value = await SystemTenantPackageApi.getTenantPackageList()
})

const [FormModal, ModalApi] = useVbenModal({
  connectedComponent: TenantForm,
})

const onActionClick = async (command: string, row?: Recordable) => {
  if (command === 'create') {
    ModalApi.setData({}).open()
  } else if (command === 'edit') {
    ModalApi.setData(row).open()
  } else if (command === 'delete') {
    try {
      await message.delConfirm()
      await SystemTenantApi.deleteTenant(row!.id)
      GridApi.grid.remove(row)
      message.success('删除成功')
    } catch {}
  }
}

const [GridTable, GridApi, SearchForm, formValues] = useGridTable({
  title: '租户列表',
  formConfig: {
    schemas: useMainSearchSchema(),
    onSubmit: () => {
      GridApi.reload(formValues.value)
    },
  },
  gridConfig: {
    columns: useMainGridColumns(onActionClick),
  },
  fetchDataApi: SystemTenantApi.getTenantPage,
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
        <el-button round type="primary" v-access:code="['system:tenant:create']" @click="onActionClick('create')">
          <Icon icon="ep:plus" />
          <span>新增租户</span>
        </el-button>
        <GridExportButton
          file-name="租户列表.xls"
          :code="['system:tenant:export']"
          :api="SystemTenantApi.exportTenant"
          :params="formValues" />
      </template>
      <template #package="{ row }">
        <el-tag v-if="row.packageId === 0" type="danger">系统租户</el-tag>
        <template v-else v-for="item in packageList">
          <el-tag type="success" :key="item.id" v-if="item.id === row.packageId">
            {{ item.name }}
          </el-tag>
        </template>
      </template>
    </GridTable>
  </PageLayout>
</template>
