<script lang="ts" setup>
import { useVbenModal } from '@vben/common-ui'

import { SystemDeptApi, SystemUserApi } from '#/api'
import { $t } from '#/locales'

import { useMainGridColumns } from './data'
import DeptForm from './modules/dept-form.vue'

const message = useMessage()

/** 切换树形展开/收缩状态 */
const isExpanded = ref(true)

const [FormModal, FormModalApi] = useVbenModal({
  connectedComponent: DeptForm,
  destroyOnClose: true,
})

const onActionClick = async (command: string, row?: Recordable) => {
  try {
    if (command === 'toggleExpand') {
      isExpanded.value = !isExpanded.value
      GridApi.grid.setAllTreeExpand(isExpanded.value)
    } else if (command === 'append') {
      FormModalApi.setData({ parentId: row?.id }).open()
    } else if (command === 'create') {
      FormModalApi.setData({}).open()
    } else if (command === 'edit') {
      FormModalApi.setData(row).open()
    } else if (command === 'delete') {
      await message.delConfirm($t('ui.actionMessage.deleteConfirm', [row?.name]))
      GridApi.setLoading(true)
      await SystemDeptApi.deleteDept(row?.id)
      message.success($t('ui.actionMessage.operationSuccess'))
      GridApi.query()
    }
  } finally {
    GridApi.setLoading(false)
  }
}

const [GridTable, GridApi] = useGridTable({
  title: '部门列表',
  gridConfig: {
    columns: useMainGridColumns(onActionClick),
    treeConfig: {
      parentField: 'parentId',
      rowField: 'id',
      trigger: 'cell',
      transform: true,
      expandAll: true,
      reserve: true,
    },
    rowConfig: {
      keyField: 'id',
    },
    pagerConfig: {
      enabled: false,
    },
  },
  fetchDataApi: SystemDeptApi.getDeptList,
  afterFetchData: async (data: Recordable[]) => {
    const ids = data.reduce((result: number[], item) => {
      if (item.leaderUserId && !result.includes(item.leaderUserId)) {
        result.push(item.leaderUserId)
      }
      return result
    }, [])

    const userList = await SystemUserApi.getSimpleUserList(ids)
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
    <FormModal @success="GridApi.query()" />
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
