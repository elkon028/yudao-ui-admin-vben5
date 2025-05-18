<script lang="ts" setup>
import { useAccess } from '@vben/access'

import { SystemDeptApi, SystemUserApi } from '#/api'

import { gridColumns } from './data'

const { hasAccessByCodes } = useAccess()

const [GridTable, GridApi] = useGridTable({
  title: '部门列表',
  gridConfig: {
    columns: gridColumns,
    treeConfig: {
      transform: true,
      parentField: 'parentId',
      rowField: 'id',
    },
    pagerConfig: {
      enabled: false,
    },
  },
  fetchDataApi: SystemDeptApi.getDeptList,
  afterFetchData: async (data: Recordable[]) => {
    const ids = data.reduce((result, item) => {
      if (item.leaderUserId) {
        result.push(item.leaderUserId as number)
      }
      return result
    }, [] as number[])

    const userList = await SystemUserApi.getSimpleUserList(ids as number[])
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
