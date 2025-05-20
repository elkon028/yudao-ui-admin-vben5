<script lang="ts" setup>
import { useVbenModal } from '@vben/common-ui'
import { $t } from '@vben/locales'

import { SystemUserApi } from '#/api'

import { formColumns, gridColumns } from './data'
import AssignRoleForm from './modules/assign-role-form.vue'
import ResetPasswordForm from './modules/reset-password-form.vue'
import UserForm from './modules/user-form.vue'

const [UserFormModal, UserFormModalApi] = useVbenModal({
  connectedComponent: UserForm,
  destroyOnClose: true,
})

const [AssignRoleModal, assignRoleModalApi] = useVbenModal({
  connectedComponent: AssignRoleForm,
  destroyOnClose: true,
})

const [ResetPasswordModal, resetPasswordModalApi] = useVbenModal({
  connectedComponent: ResetPasswordForm,
  destroyOnClose: true,
})

const onStatusChange = async (status: number, row: Recordable) => {
  row.status = status ? 0 : 1
  return await Promise.resolve(status ? 0 : 1)
}

const onActionClick = async (command: string, row?: Recordable) => {
  if (command === 'create') {
    UserFormModalApi.setData({}).open()
  } else if (command === 'edit') {
    UserFormModalApi.setData(row).open()
  } else if (command === 'assignRole') {
    assignRoleModalApi.setData(row).open()
  } else if (command === 'resetPassword') {
    resetPasswordModalApi.setData(row).open()
  } else if (command === 'deptSelect') {
    formValues.value.deptId = row?.id
    GridApi.reload(formValues.value)
  }
}

const [GridTable, GridApi, SearchForm, formValues] = useGridTable({
  title: '用户列表',
  formConfig: {
    columns: formColumns,
    onSubmit: () => {
      GridApi.reload(formValues.value)
    },
  },
  gridConfig: {
    columns: gridColumns(onActionClick, onStatusChange),
    toolbarConfig: {
      import: true,
    },
  },
  fetchDataApi: SystemUserApi.getUserPage,
})
</script>
<template>
  <PageLayout>
    <UserFormModal @success="GridApi.query()" />
    <AssignRoleModal @success="GridApi.query()" />
    <ResetPasswordModal @success="GridApi.query()" />
    <el-container class="gap-4">
      <el-aside width="240px">
        <SystemUserDeptTree v-model="formValues.deptId" @node-click="onActionClick('deptSelect', $event)" />
      </el-aside>
      <el-main>
        <el-container>
          <el-header>
            <SearchForm />
          </el-header>
          <el-main>
            <GridTable>
              <template #toolbar-tools>
                <ElButton type="primary" @click="onActionClick('create')" v-access:code="['system:user:create']">
                  <Icon icon="ep:plus" />
                  {{ $t('ui.actionTitle.create', ['用户']) }}
                </ElButton>
                <ElButton circle @click="onActionClick('export')" v-access:code="['system:user:export']">
                  <Icon icon="ep:download" />
                </ElButton>
                <ElButton circle @click="onActionClick('import')" v-access:code="['system:user:import']">
                  <Icon icon="ep:upload" />
                </ElButton>
              </template>
            </GridTable>
          </el-main>
        </el-container>
      </el-main>
    </el-container>
  </PageLayout>
</template>
