<script lang="ts" setup>
import { ElTree } from 'element-plus'

import { SystemDeptApi } from '#/api'
import { arrayToTree, treeDefaultProps } from '#/utils/array'

defineOptions({ name: 'SystemUserDeptTree' })
const emits = defineEmits(['nodeClick'])

const modelValue = defineModel({ type: Number })

const loading = ref(false)
const searchValue = ref('')
const deptList = ref<Recordable[]>() // 树形结构
const treeRef = ref<InstanceType<typeof ElTree>>()

/** 初始化 */
onMounted(async () => {
  loading.value = true
  const data = await SystemDeptApi.getSimpleDeptList()
  deptList.value = arrayToTree(data)
  loading.value = false
})

/** 监听 searchValue */
watch(searchValue, (value: string) => {
  // eslint-disable-next-line
  treeRef.value!.filter(value)
})

/** 基于名字过滤 */
const filterNode = (name: string, data: any) => {
  if (!name) return true
  return data.name.includes(name)
}

/** 处理部门被点击 */
const handleNodeClick = async (row: { [key: string]: any }) => {
  emits('nodeClick', row)
}
</script>

<template>
  <el-card v-loading="loading" class="h-full" body-class="h-full">
    <div class="flex h-full flex-col">
      <el-input v-model="searchValue" class="mb-[20px]" clearable placeholder="请输入部门名称">
        <template #prefix>
          <Icon icon="ep:search" />
        </template>
      </el-input>
      <el-scrollbar class="flex-1">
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
    </div>
  </el-card>
</template>
