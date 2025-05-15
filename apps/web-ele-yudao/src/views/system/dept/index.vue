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
  { title: '部门编号', field: 'id', align: 'center' },
  { title: '部门名称', field: 'name', treeNode: true },
  { title: '负责人', field: 'leaderUser' },
  { title: '排序值', field: 'sort', align: 'center' },
  { title: '状态', field: 'status', align: 'center', slots: { default: 'status' } },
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
  title: '部门列表',
  formConfig: { schema: formSchema },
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
        <el-button type="primary" link v-access:code="['system:dept:update']" @click="handleCommand('update', row)">
          <Icon icon="ep:edit" />修改
        </el-button>
        <el-button type="danger" link v-access:code="['system:dept:delete']" @click="handleCommand('delete', row)">
          <Icon icon="ep:delete" />删除
        </el-button>
      </template>
    </GridTable>
  </PageLayout>
</template>
