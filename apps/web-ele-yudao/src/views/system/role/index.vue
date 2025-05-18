<script lang="ts" setup>
import { useAccess } from '@vben/access'

import { SystemRoleApi } from '#/api'
import { DICT_TYPE } from '#/utils'

import { formColumns, gridColumns } from './data'

const { hasAccessByCodes } = useAccess()

const [GridTable, GridApi, SearchForm, formValues] = useGridTable({
  title: '角色列表',
  formConfig: {
    columns: formColumns,
    onSubmit: () => {
      GridApi.reload(formValues.value)
    },
  },
  gridConfig: { columns: gridColumns },
  fetchDataApi: SystemRoleApi.getRolePage,
})

const handleCommand = async (command: string, row: Recordable) => {
  console.log(command, row)
}
</script>
<template>
  <PageLayout>
    <template #header>
      <SearchForm />
    </template>
    <GridTable>
      <template #type="{ row }">
        <DictTag :type="DICT_TYPE.SYSTEM_ROLE_TYPE" :value="row.type" />
      </template>
      <template #status="{ row }">
        <DictTag :type="DICT_TYPE.COMMON_STATUS" :value="row.status" />
      </template>
      <template #action="{ row }">
        <el-button type="primary" link v-access:code="['system:role:update']" @click="handleCommand('update', row)">
          <Icon icon="ep:edit" />修改
        </el-button>
        <el-dropdown
          @command="(command) => handleCommand(command, row)"
          v-access:code="[
            'system:permission:assign-role-menu',
            'system:permission:assign-role-data-scope',
            'system:role:delete',
          ]">
          <el-button type="primary" link><Icon icon="ep:d-arrow-right" /> 更多</el-button>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="assignMenu" v-if="hasAccessByCodes(['system:permission:assign-role-menu'])">
                <Icon icon="carbon:list-checked-mirror" />菜单权限
              </el-dropdown-item>
              <el-dropdown-item
                command="assignData"
                v-if="hasAccessByCodes(['system:permission:assign-role-data-scope'])">
                <Icon icon="carbon:data-view-alt" />数据权限
              </el-dropdown-item>
              <el-dropdown-item command="delete" v-if="hasAccessByCodes(['system:role:delete'])">
                <Icon icon="ep:delete" />删除
              </el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </template>
    </GridTable>
  </PageLayout>
</template>
