<script lang="ts" setup>
import { useVbenModal } from '@vben/common-ui'
import { $t } from '@vben/locales'

import { SystemUserApi } from '#/api'

import { useMainSearchSchema, useMainGridColumns } from './data'
import AssignRoleForm from './modules/assign-role-form.vue'
import ImportForm from './modules/import-form.vue'
import ResetPasswordForm from './modules/reset-password-form.vue'
import UserForm from './modules/user-form.vue'

const loading = reactive<Recordable<boolean>>({
  export: false,
})

const dept = ref<Recordable>()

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

const [ImportModal, importModalApi] = useVbenModal({
  connectedComponent: ImportForm,
  destroyOnClose: true,
})

const onStatusChange = async (status: number, row: Recordable) => {
  row.status = status ? 0 : 1
  return await Promise.resolve(status ? 0 : 1)
}

const onActionClick = async (command: string, row?: Recordable) => {
  try {
    if (command === 'create') {
      UserFormModalApi.setData({}).open()
    } else if (command === 'edit') {
      UserFormModalApi.setData(row).open()
    } else if (command === 'assignRole') {
      assignRoleModalApi.setData(row).open()
    } else if (command === 'resetPassword') {
      resetPasswordModalApi.setData(row).open()
    } else if (command === 'deptSelect') {
      if (row?.id) {
        dept.value = row
        formValues.value.deptId = row?.id
        GridApi.reload(formValues.value)
      } else {
        dept.value = undefined
        formValues.value.deptId = undefined
        GridApi.reload(formValues.value)
      }
    } else if (command === 'import') {
      importModalApi.open()
    }
  } finally {
    Object.keys(loading).forEach((key: string) => {
      loading[key] = false
    })
  }
}

const [GridTable, GridApi, SearchForm, formValues] = useGridTable({
  title: '用户列表',
  formConfig: {
    totalCols: 3,
    schemas: useMainSearchSchema(),
    onSubmit: () => {
      GridApi.reload(formValues.value)
    },
  },
  gridConfig: {
    columns: useMainGridColumns(onActionClick, onStatusChange),
  },
  fetchDataApi: SystemUserApi.getUserPage,
})
</script>
<template>
  <PageLayout>
    <UserFormModal @success="GridApi.query()" />
    <AssignRoleModal @success="GridApi.query()" />
    <ResetPasswordModal @success="GridApi.query()" />
    <ImportModal @success="GridApi.query()" />

    <el-container class="compact gap-4">
      <el-aside width="240px">
        <SystemDeptTree v-model="formValues.deptId" @node-click="onActionClick('deptSelect', $event)" />
      </el-aside>
      <el-main>
        <el-container class="compact">
          <el-header>
            <SearchForm />
          </el-header>
          <el-main>
            <GridTable>
              <template #toolbar-actions>
                <template v-if="formValues.deptId">
                  <el-divider direction="vertical" />
                  <el-tag closable type="info" @close="onActionClick('deptSelect')">
                    {{ dept?._path.map((node: any) => node.name).join(' / ') }}
                  </el-tag>
                </template>
              </template>
              <template #toolbar-tools>
                <ElButton round type="primary" @click="onActionClick('create')" v-access:code="['system:user:create']">
                  <Icon icon="ep:plus" />
                  {{ $t('ui.actionTitle.create', ['用户']) }}
                </ElButton>
                <GridExportButton
                  file-name="用户.xls"
                  :code="['system:user:export']"
                  :api="SystemUserApi.exportUser"
                  :params="formValues" />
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
