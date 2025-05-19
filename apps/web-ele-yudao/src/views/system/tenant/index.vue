<script lang="ts" setup>
import { useVbenModal } from '@vben/common-ui'

import { SystemTenantApi, SystemTenantPackageApi } from '#/api'
import { DICT_TYPE, downloadFileFromBlob } from '#/utils'

import { formColumns, gridColumns } from './data'
import TenantForm from './modules/tenant-form.vue'

const message = useMessage()

const packageList = ref<SystemTenantPackageApi.SystemTenantPackageApi.TenantPackage[]>([])
onMounted(async () => {
  packageList.value = await SystemTenantPackageApi.getTenantPackageList()
})

const [GridTable, GridApi, SearchForm, formValues] = useGridTable({
  title: '租户列表',
  formConfig: {
    columns: formColumns,
    onSubmit: () => {
      GridApi.reload(formValues.value)
    },
  },
  gridConfig: {
    columns: gridColumns,
    exportConfig: {
      remote: false,
      filename: '租户列表',
      types: ['xlsx'],
      async exportMethod() {
        const data = await SystemTenantApi.exportTenant(formValues.value)
        downloadFileFromBlob({ source: data, fileName: '租户列表.xlsx' })
      },
    },
  },
  fetchDataApi: SystemTenantApi.getTenantPage,
})

const [FormModal, ModalApi] = useVbenModal({
  connectedComponent: TenantForm,
})

const handleCommand = async (command: string, row?: Recordable) => {
  if (command === 'create') {
    ModalApi.setData({}).open()
  } else if (command === 'update') {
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
</script>
<template>
  <PageLayout>
    <template #header>
      <SearchForm />
    </template>

    <FormModal @success="GridApi.query()" />

    <GridTable>
      <template #toolbar-tools>
        <el-button type="primary" v-access:code="['system:tenant:create']" @click="handleCommand('create')">
          <Icon icon="ep:plus" />
          <span>新增租户</span>
        </el-button>
      </template>
      <template #package="{ row }">
        <el-tag v-if="row.packageId === 0" type="danger">系统租户</el-tag>
        <template v-else v-for="item in packageList">
          <el-tag type="success" :key="item.id" v-if="item.id === row.packageId">
            {{ item.name }}
          </el-tag>
        </template>
      </template>
      <template #status="{ row }">
        <DictTag :type="DICT_TYPE.COMMON_STATUS" :value="row.status" />
      </template>
      <template #action="{ row }">
        <el-button link type="primary" v-access:code="['system:tenant:update']" @click="handleCommand('update', row)">
          <Icon icon="ep:edit" />
          <span>修改</span>
        </el-button>
        <el-button
          link
          type="danger"
          :disabled="row.packageId === 0"
          v-access:code="['system:tenant:delete']"
          @click="handleCommand('delete', row)">
          <Icon icon="ep:delete" />
          <span>删除</span>
        </el-button>
      </template>
    </GridTable>
  </PageLayout>
</template>
