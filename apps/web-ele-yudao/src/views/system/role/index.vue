<script lang="ts" setup>
import { useAccess } from '@vben/access'

import { RoleApi } from '#/api'
import { DICT_TYPE, getIntDictOptions } from '#/utils'

const { hasAccessByCodes } = useAccess()

const formSchema = [
  {
    label: '角色名称',
    component: 'Input',
    fieldName: 'name',
    componentProps: {
      placeholder: '模糊查询角色名称',
    },
  },
  {
    label: '角色标识',
    component: 'Input',
    fieldName: 'code',
    componentProps: {
      placeholder: '模糊查询角色标识',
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
  { title: '角色编号', field: 'id', align: 'center' },
  { title: '角色名称', field: 'name' },
  { title: '角色类型', field: 'type', align: 'center', slots: { default: 'type' } },
  { title: '角色标识', field: 'code', align: 'center' },
  { title: '显示顺序', field: 'sort', align: 'center' },
  { title: '状态', field: 'status', align: 'center', slots: { default: 'status' } },
  { title: '备注', field: 'remark' },
  { title: '创建时间', field: 'createTime', formatter: 'formatDateTime' },
  {
    title: '操作',
    field: 'action',
    fixed: 'right',
    align: 'center',
    slots: { default: 'action' },
  },
]

const [GridTable, GridApi] = useGridTable({
  title: '角色列表',
  formConfig: { schema: formSchema },
  gridConfig: { columns },
  fetchDataApi: RoleApi.getRolePage,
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
