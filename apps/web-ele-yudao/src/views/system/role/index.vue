<script lang="ts" setup>
import { useVbenModal } from '@vben/common-ui'

import { SystemRoleApi } from '#/api'

import { useMainGridColumns, useMainSearchSchema } from './data'
import AssignDataPermissionForm from './modules/assign-data-permission-form.vue'
import AssignMenuPermissionForm from './modules/assign-menu-form.vue'
import Form from './modules/form.vue'

const message = useMessage()

const [AssignDataPermissionFormModel, AssignDataPermissionFormApi] = useVbenModal({
  connectedComponent: AssignDataPermissionForm,
  destroyOnClose: true,
})

const [AssignMenuPermissionFormModel, AssignMenuPermissionFormApi] = useVbenModal({
  connectedComponent: AssignMenuPermissionForm,
  destroyOnClose: true,
})

const [FormModal, FormModalApi] = useVbenModal({
  connectedComponent: Form,
  destroyOnClose: true,
})

const onActionClick = async (command: string, row?: Recordable) => {
  try {
    if (command === 'create') {
      FormModalApi.setData({}).open()
    } else if (command === 'edit') {
      FormModalApi.setData(row).open()
    } else if (command === 'delete') {
      await message.delConfirm(`您确定要删除角色 ${row!.name} 吗？`)
      GridApi.setLoading(true)
      await SystemRoleApi.deleteRole(row!.id)
      message.success('删除成功')
      GridApi.query()
    } else if (command === 'assign-data-permission') {
      AssignDataPermissionFormApi.setData(row).open()
    } else if (command === 'assign-menu-permission') {
      AssignMenuPermissionFormApi.setData(row).open()
    }
  } catch {
    // 避免 message.confirm 取消警告
  } finally {
    GridApi.setLoading(false)
  }
}

const [GridTable, GridApi, SearchForm, formValues] = useGridTable({
  title: '角色列表',
  formConfig: {
    schemas: useMainSearchSchema(),
    onSubmit: () => {
      GridApi.reload(formValues.value)
    },
  },
  gridConfig: { columns: useMainGridColumns(onActionClick) },
  fetchDataApi: SystemRoleApi.getRolePage,
})
</script>
<template>
  <PageLayout>
    <template #header>
      <SearchForm />
    </template>

    <FormModal @success="GridApi.query()" />
    <AssignDataPermissionFormModel @success="GridApi.query()" />
    <AssignMenuPermissionFormModel @success="GridApi.query()" />

    <GridTable>
      <template #toolbar-tools>
        <el-button round type="primary" v-access:code="['system:role:create']" @click="onActionClick('create')">
          <Icon icon="ep:plus" />
          <span>{{ $t('ui.actionTitle.create', ['角色']) }}</span>
        </el-button>
        <GridExportButton
          file-name="角色列表.xls"
          :code="['system:role:export']"
          :api="SystemRoleApi.exportRole"
          :params="formValues" />
      </template>
    </GridTable>
  </PageLayout>
</template>
