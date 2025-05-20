<script setup lang="ts">
import { ElTreeV2 } from 'element-plus'

import { SystemMenuApi } from '#/api'
import { arrayToTree } from '#/utils'

const modelValue = defineModel<number[]>({ default: [] })

const expandAll = ref(false) // 展开/折叠
const checkedAll = ref(false) // 全选/全不选
const treeRef = ref<InstanceType<typeof ElTreeV2>>() // 树组件 Ref

const loading = ref(true) // 加载中
const menuData = ref<any[]>([]) // 菜单数据
const menuItems = ref<any[]>([]) // 菜单项
const keyword = ref<string>('')

const checkedKeys = ref<number[]>([]) // 选中的菜单项

onMounted(async () => {
  await nextTick()
  loading.value = true
  menuData.value = arrayToTree(await SystemMenuApi.getSimpleMenusList(), (current) => {
    menuItems.value.push(current)
  })
  loading.value = false
})

const handleSubmit = () => {
  modelValue.value = [...treeRef.value!.getHalfCheckedKeys(), ...treeRef.value!.getCheckedKeys(true)].map(Number)
}

/** 全选/全不选 */
const handleCheckedAll = async () => {
  treeRef.value!.setCheckedKeys(checkedAll.value ? menuItems.value.map((item) => item.id) : [])
  await nextTick()
  handleSubmit()
}

/** 展开/折叠全部 */
const handleExpandAll = async () => {
  treeRef.value!.setExpandedKeys(expandAll.value ? menuItems.value.map((item) => item.id) : [])
}
const filterMethod = (query: string, node: Recordable) => node.name!.includes(query)

watch(
  () => keyword.value,
  () => {
    // eslint-disable-next-line
    treeRef.value!.filter(keyword.value)
  },
)

watch(
  () => modelValue.value,
  () => {
    checkedKeys.value = menuItems.value.reduce((result, item) => {
      if (item.isLeaf && modelValue.value.includes(item.id)) {
        result.push(item.id)
      }
      return result
    }, [] as number[])

    // console.log(checkedKeys.value)
  },
  { immediate: true },
)
</script>
<template>
  <el-card class="w-full" shadow="never" body-class="flex flex-col gap-4" v-loading="loading">
    <div class="flex items-center justify-between border-b pb-4 text-sm">
      <el-switch v-model="checkedAll" active-text="全选" inactive-text="全不选" @change="handleCheckedAll" />
      <el-switch v-model="expandAll" active-text="展开全部" inactive-text="折叠全部" @change="handleExpandAll" />
    </div>
    <el-input v-model="keyword" placeholder="请输入菜单名称" clearable />
    <ElTreeV2
      ref="treeRef"
      class="min-h-[210px]"
      empty-text="暂无数据"
      node-key="id"
      show-checkbox
      :height="210"
      :data="menuData"
      :props="{ value: 'id', label: 'name', children: 'children' }"
      :default-checked-keys="checkedKeys"
      :filter-method="filterMethod"
      @check-change="handleSubmit" />
  </el-card>
</template>
