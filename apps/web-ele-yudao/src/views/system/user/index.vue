<script lang="ts" setup>
import { useAccess } from '@vben/access'

import { UserApi } from '#/api'
import { DICT_TYPE, getIntDictOptions } from '#/utils'

const { hasAccessByCodes } = useAccess()

const formSchema = [
  {
    label: '用户名称',
    component: 'Input',
    fieldName: 'username',
    componentProps: {
      placeholder: '模糊查询用户名称',
    },
  },
  {
    label: '手机号码',
    component: 'Input',
    fieldName: 'mobile',
    componentProps: {
      placeholder: '模糊查询手机号码',
    },
  },
  {
    label: '状态',
    component: 'Select',
    fieldName: 'status',
    componentProps: {
      options: getIntDictOptions(DICT_TYPE.COMMON_STATUS),
    },
  },
  {
    label: '创建时间',
    component: 'DatePicker',
    fieldName: 'createTime',
    componentProps: {
      type: 'daterange',
    },
  },
]

const columns = [
  { field: 'id', title: '用户编号', align: 'center' },
  { title: '用户名称', field: 'username' },
  { title: '用户昵称', field: 'nickname' },
  { title: '部门', field: 'deptName' },
  { title: '邮箱', field: 'email' },
  { title: '手机号', field: 'mobile' },
  { title: '状态', field: 'status', align: 'center', slots: { default: 'status' } },
  { field: 'createTime', title: '创建时间', formatter: 'formatDateTime' },
  {
    title: '操作',
    field: 'action',
    fixed: 'right',
    align: 'center',
    slots: { default: 'action' },
  },
]

const formValues = ref<Recordable>({})
const [GridTable, GridApi] = useGridTable({
  title: '用户列表',
  formConfig: {
    schema: formSchema,
    handleValuesChange(values: Recordable) {
      formValues.value = values
    },
  },
  gridConfig: { columns },
  fetchDataApi: UserApi.getUserPage,
})

const handleCommand = async (command: string, row: Recordable) => {
  if (command === 'deptSelect') {
    await GridApi.formApi.resetForm()
    await GridApi.formApi.setFieldValue('deptId', row.id, false)
    await GridApi.formApi.submitForm()
  }
}
</script>
<template>
  <PageLayout>
    <el-container class="gap-4">
      <el-aside width="240px">
        <SystemUserDeptTree v-model="formValues.deptId" @node-click="handleCommand('deptSelect', $event)" />
      </el-aside>
      <el-main>
        <GridTable>
          <template #status="{ row }">
            <el-switch
              v-model="row.status"
              :active-value="0"
              :inactive-value="1"
              :disabled="!hasAccessByCodes(['system:user:update'])"
              @change="handleCommand('switchStatus', row)" />
          </template>
          <template #action="{ row }">
            <el-button type="primary" link v-access:code="['system:user:update']">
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
                  <el-dropdown-item command="resetPassword" v-if="hasAccessByCodes(['system:user:update-password'])">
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
  </PageLayout>
</template>
