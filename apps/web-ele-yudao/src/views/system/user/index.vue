<script lang="ts" setup>
import { useAccess } from '@vben/access'
import { useVbenModal } from '@vben/common-ui'
import { $t } from '@vben/locales'

import { SystemUserApi } from '#/api'

import { formColumns, gridColumns } from './data'
import AssignRoleForm from './modules/assign-role-form.vue'
import ResetPasswordForm from './modules/reset-password-form.vue'
import UserForm from './modules/user-form.vue'

const { hasAccessByCodes } = useAccess()

const [GridTable, GridApi, SearchForm, formValues] = useGridTable({
  title: '用户列表',
  formConfig: {
    columns: formColumns,
    onSubmit: () => {
      GridApi.reload(formValues.value)
    },
  },
  gridConfig: {
    columns: gridColumns,
    toolbarConfig: {
      import: true,
    },
  },
  fetchDataApi: SystemUserApi.getUserPage,
})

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

const handleCommand = async (command: string, row?: Recordable) => {
  if (command === 'assignRole') {
    assignRoleModalApi.setData(row).open()
  } else if (command === 'resetPassword') {
    resetPasswordModalApi.setData(row).open()
  } else if (command === 'update') {
    UserFormModalApi.setData(row).open()
  } else if (command === 'create') {
    UserFormModalApi.setData({}).open()
  } else if (command === 'deptSelect') {
    formValues.value.deptId = row?.id
    GridApi.reload(formValues.value)
  }
}
</script>
<template>
  <PageLayout>
    <UserFormModal @success="GridApi.query()" />
    <AssignRoleModal @success="GridApi.query()" />
    <ResetPasswordModal @success="GridApi.query()" />
    <el-container class="gap-4">
      <el-aside width="240px">
        <SystemUserDeptTree v-model="formValues.deptId" @node-click="handleCommand('deptSelect', $event)" />
      </el-aside>
      <el-main>
        <el-container>
          <el-header>
            <SearchForm />
          </el-header>
          <el-main>
            <GridTable>
              <template #toolbar-tools>
                <ElButton type="primary" @click="handleCommand('create')" v-access:code="['system:user:create']">
                  <Icon icon="ep:plus" />
                  {{ $t('ui.actionTitle.create', ['用户']) }}
                </ElButton>
                <ElButton
                  type="primary"
                  class="ml-2"
                  @click="handleCommand('export')"
                  v-access:code="['system:user:export']">
                  <Icon icon="ep:download" />
                  {{ $t('ui.actionTitle.export') }}
                </ElButton>
                <ElButton
                  type="primary"
                  class="ml-2"
                  @click="handleCommand('import')"
                  v-access:code="['system:user:import']">
                  <Icon icon="ep:upload" />
                  {{ $t('ui.actionTitle.import', ['用户']) }}
                </ElButton>
              </template>
              <template #status="{ row }">
                <el-switch
                  v-model="row.status"
                  :active-value="0"
                  :inactive-value="1"
                  :disabled="!hasAccessByCodes(['system:user:update'])"
                  @change="handleCommand('switchStatus', row)" />
              </template>
              <template #action="{ row }">
                <el-button
                  type="primary"
                  link
                  v-access:code="['system:user:update']"
                  @click="handleCommand('update', row)">
                  <Icon icon="ep:edit" />
                  <span>修改</span>
                </el-button>
                <el-dropdown
                  @command="(command) => handleCommand(command, row)"
                  v-access:code="[
                    'system:user:delete',
                    'system:user:update-password',
                    'system:permission:assign-user-role',
                  ]">
                  <el-button type="primary" link>
                    <Icon icon="ep:d-arrow-right" />
                    <span>更多</span>
                  </el-button>
                  <template #dropdown>
                    <el-dropdown-menu>
                      <el-dropdown-item command="delete" v-if="hasAccessByCodes(['system:user:delete'])">
                        <Icon icon="ep:delete" />
                        <span>删除</span>
                      </el-dropdown-item>
                      <el-dropdown-item
                        command="resetPassword"
                        v-if="hasAccessByCodes(['system:user:update-password'])">
                        <Icon icon="ep:key" />
                        <span>重置密码</span>
                      </el-dropdown-item>
                      <el-dropdown-item
                        command="assignRole"
                        v-if="hasAccessByCodes(['system:permission:assign-user-role'])">
                        <Icon icon="ep:circle-check" />
                        <span>分配角色</span>
                      </el-dropdown-item>
                    </el-dropdown-menu>
                  </template>
                </el-dropdown>
              </template>
            </GridTable>
          </el-main>
        </el-container>
      </el-main>
    </el-container>
  </PageLayout>
</template>
