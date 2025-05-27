<script lang="ts" setup>
import { ref } from 'vue'

import { useVbenModal } from '@vben/common-ui'

import { ElButton } from 'element-plus'

import { SystemMenuApi } from '#/api'
import { $t } from '#/locales'
import { SystemMenuTypeEnum } from '#/utils'

import { useGridColumns } from './data'
import MenuForm from './modules/menu-form.vue'

const message = useMessage()

/** 切换树形展开/收缩状态 */
const isExpanded = ref(false)
/** 过滤条件 */
const filterText = ref('')
const cacheData = ref<any[]>()

const [FormModal, FormModalApi] = useVbenModal({
  connectedComponent: MenuForm,
  destroyOnClose: true,
})

/** 表格操作按钮的回调函数 */
async function onActionClick(command: string, row?: Recordable) {
  try {
    if (command === 'filter') {
      if (!cacheData.value) {
        cacheData.value = GridApi.grid.getData()
      }
      const data = cacheData.value
      GridApi.grid.reloadData(
        data.filter((item) => item.name.toLowerCase().includes((filterText.value || '').toLowerCase())),
      )
    } else if (command === 'append') {
      FormModalApi.setData({ pid: row!.id }).open()
    } else if (command === 'create') {
      FormModalApi.setData({}).open()
    } else if (command === 'edit') {
      FormModalApi.setData(row).open()
    } else if (command === 'delete') {
      await message.delConfirm(`您确定要删除菜单 ${row!.name} 吗？`)
      GridApi.setLoading(true)
      await SystemMenuApi.deleteMenu(row!.id)
      GridApi.query()
    } else if (command === 'toggleExpand') {
      isExpanded.value = !isExpanded.value
      GridApi.grid.setAllTreeExpand(isExpanded.value)
    }
  } finally {
    GridApi.setLoading(false)
  }
}

const [Grid, GridApi] = useGridTable({
  gridConfig: {
    columns: useGridColumns(onActionClick),
    pagerConfig: {
      enabled: false,
    },
    rowConfig: {
      keyField: 'id',
    },
    cellConfig: {
      height: 40,
    },
    virtualYConfig: {
      enabled: true,
      gt: 0,
    },
    treeConfig: {
      parentField: 'parentId',
      rowField: 'id',
      trigger: 'cell',
      transform: true,
      reserve: true,
    },
  },
  fetchDataApi: SystemMenuApi.getMenuList,
})
</script>

<template>
  <PageLayout>
    <FormModal @success="GridApi.query()" />
    <Grid>
      <template #toolbar-actions>
        <div class="w-60">
          <el-input v-model="filterText" clearable placeholder="搜索菜单" @input="onActionClick('filter')">
            <template #prefix>
              <Icon icon="carbon:search" />
            </template>
          </el-input>
        </div>
      </template>
      <template #toolbar-tools>
        <ElButton type="primary" @click="onActionClick('create')" v-access:code="['system:menu:create']">
          <Icon icon="ep:plus" />
          <span>{{ $t('ui.actionTitle.create', ['菜单']) }}</span>
        </ElButton>
        <ElButton round @click="onActionClick('toggleExpand')">
          <Icon
            icon="carbon:row-expand"
            class="rotate-0 transition-all duration-500"
            :class="{ '!rotate-180': isExpanded }" />
          <span>{{ isExpanded ? '收起' : '展开' }}</span>
        </ElButton>
      </template>
      <template #name="{ row }">
        <div class="flex w-full items-center gap-1">
          <div class="size-5 flex-shrink-0">
            <Icon v-if="row.type === SystemMenuTypeEnum.BUTTON" icon="carbon:square-outline" class="size-full" />
            <Icon v-else-if="row.icon" :icon="row.icon || 'carbon:circle-dash'" class="size-full" />
          </div>
          <span class="flex-auto">{{ $t(row.name) }}</span>
          <div class="items-center justify-end"></div>
        </div>
      </template>
    </Grid>
  </PageLayout>
</template>
