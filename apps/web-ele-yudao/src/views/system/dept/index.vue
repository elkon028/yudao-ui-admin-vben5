<script lang="ts" setup>
import { SystemDeptApi, SystemUserApi } from '#/api'

import { gridColumns } from './data'

/** 切换树形展开/收缩状态 */
const isExpanded = ref(true)

const onActionClick = async (command: string, row?: Recordable) => {
  console.log(command, row)
  if (command === 'toggleExpand') {
    isExpanded.value = !isExpanded.value
    GridApi.grid.setAllTreeExpand(isExpanded.value)
  }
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
    <GridTable>
      <template #toolbar-tools>
        <el-button round type="primary" v-access:code="['system:dept:create']" @click="onActionClick('create')">
          <Icon icon="ep:plus" />
          <span>新增部门</span>
        </el-button>
        <ElButton round @click="onActionClick('toggleExpand')">
          <Icon
            icon="carbon:row-expand"
            class="rotate-0 transition-all duration-500"
            :class="{ '!rotate-180': isExpanded }" />
          <span>{{ isExpanded ? '收起' : '展开' }}</span>
        </ElButton>
      </template>
    </GridTable>
  </PageLayout>
</template>
