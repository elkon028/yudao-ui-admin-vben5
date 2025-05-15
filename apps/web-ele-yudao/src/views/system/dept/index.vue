<script lang="ts" setup>
import { useAccess } from '@vben/access'

import { DeptApi, UserApi } from '#/api'
import { DICT_TYPE, getIntDictOptions } from '#/utils'

const { hasAccessByCodes } = useAccess()

const formSchema = [
  {
    label: '部门名称',
    component: 'Input',
    fieldName: 'name',
    componentProps: {
      placeholder: '模糊查询部门名称',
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
]

const columns = [
  { field: 'id', title: '部门编号', align: 'center' },
  { title: '部门名称', field: 'name', treeNode: true },
  { title: '负责人', field: 'leaderUser' },
  { title: '排序值', field: 'sort', align: 'center' },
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
  title: '部门列表',
  formConfig: {
    schema: formSchema,
    handleValuesChange(values: Recordable) {
      formValues.value = values
    },
  },
  gridConfig: {
    columns,
    treeConfig: {
      transform: true,
      parentField: 'parentId',
      rowField: 'id',
    },
    pagerConfig: {
      enabled: false,
    },
  },
  fetchDataApi: DeptApi.getDeptPage,
  afterFetchData: async (data: Recordable[]) => {
    const ids = data.reduce((result, item) => {
      if (item.leaderUserId) {
        result.push(item.leaderUserId)
      }
      return result
    }, [] as number[])

    const userList = await UserApi.getSimpleUserList(ids.join(','))
    data.forEach((item) => {
      item.leaderUser = userList.find((user) => user.id === item.leaderUserId)?.nickname
    })
    return data
  },
  afterDataSuccess() {
    GridApi.grid.setAllTreeExpand(true)
  },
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
      <template #status="{ row }">
        <el-switch
          v-model="row.status"
          :active-value="0"
          :inactive-value="1"
          :disabled="!hasAccessByCodes(['system:user:update'])"
          @change="handleCommand('switchStatus', row)" />
      </template>
      <template #action="{ row }">
        <el-button type="primary" link v-access:code="['system:user:update']"> <Icon icon="ep:edit" />修改 </el-button>
        <el-dropdown
          @command="(command) => handleCommand(command, row)"
          v-access:code="['system:user:delete', 'system:user:update-password', 'system:permission:assign-user-role']">
          <el-button type="primary" link><Icon icon="ep:d-arrow-right" /> 更多</el-button>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="delete" v-if="hasAccessByCodes(['system:user:delete'])">
                <Icon icon="ep:delete" />删除
              </el-dropdown-item>
              <el-dropdown-item command="resetPassword" v-if="hasAccessByCodes(['system:user:update-password'])">
                <Icon icon="ep:key" />重置密码
              </el-dropdown-item>
              <el-dropdown-item command="assignRole" v-if="hasAccessByCodes(['system:permission:assign-user-role'])">
                <Icon icon="ep:circle-check" />分配角色
              </el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </template>
    </GridTable>
  </PageLayout>
</template>
