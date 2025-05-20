<script lang="ts" setup>
import { SystemDeptApi, SystemUserApi } from '#/api'

import { gridColumns } from './data'

const onActionClick = async (command: string, row?: Recordable) => {
  console.log(command, row)
}

const [GridTable, GridApi] = useGridTable({
  title: '部门列表',
  gridConfig: {
    columns: gridColumns(onActionClick),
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
</script>
<template>
  <PageLayout>
    <GridTable />
  </PageLayout>
</template>
