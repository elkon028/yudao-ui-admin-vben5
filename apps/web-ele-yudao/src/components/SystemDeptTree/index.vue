<script lang="ts" setup>
import { ElTree } from 'element-plus'

import { SystemDeptApi } from '#/api'
import { arrayToTree, treeDefaultProps } from '#/utils'

defineOptions({ name: 'SystemDeptTree' })
const emits = defineEmits(['nodeClick'])

const modelValue = defineModel({ type: Number })

const loading = ref(false)
const searchValue = ref('')
const deptList = ref<Recordable[]>([]) // 树形结构
const treeRef = ref<InstanceType<typeof ElTree>>()
const expandAll = ref(true)
/** 初始化 */
onMounted(async () => {
  loading.value = true
  const data = await SystemDeptApi.getSimpleDeptList()
  deptList.value = arrayToTree(data)
  loading.value = false
})

/** 展开所有节点 */
const onExpandAll = () => {
  expandAll.value = !expandAll.value
  Object.entries(treeRef.value?.store.nodesMap!).forEach(([_, node]) => {
    node.expanded = expandAll.value
  })
}

/** 监听 searchValue */
watch(searchValue, (value: string) => {
  treeRef.value!.filter?.(value)
})

/** 基于名字过滤 */
const filterNode = (name: string, data: any) => {
  if (!name) return true
  return data.name.toLowerCase().includes(name.toLowerCase())
}

/** 处理部门被点击 */
const handleNodeClick = async (row: { [key: string]: any }) => {
  emits('nodeClick', row)
}
</script>

<template>
  <el-card v-loading="loading" class="h-full" header-class="!p-2" body-class="!p-4">
    <template #header>
      <el-input v-model="searchValue" clearable placeholder="请输入部门名称">
        <template #prefix>
          <Icon icon="ep:search" />
        </template>
        <template #suffix>
          <el-link underline="never" @click.stop="onExpandAll">
            <Icon icon="carbon:expand-categories" />
          </el-link>
        </template>
      </el-input>
    </template>
    <el-scrollbar>
      <ElTree
        ref="treeRef"
        :current-node-key="modelValue"
        :data="deptList"
        :expand-on-click-node="false"
        :filter-node-method="filterNode"
        :props="treeDefaultProps"
        default-expand-all
        highlight-current
        node-key="id"
        @node-click="handleNodeClick" />
    </el-scrollbar>
  </el-card>
</template>
