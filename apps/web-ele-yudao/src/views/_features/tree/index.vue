<script setup lang="ts">
import type { SystemMenu } from '#/api'

import { SystemMenuApi } from '#/api'

const data = ref<SystemMenu.Menu[]>([])
const modelValue = ref<number | number[]>(1139)

const leafed = ref(false)
const strictly = ref(true)
const showCheckbox = ref(false)

onMounted(async () => {
  await nextTick()
  data.value = await SystemMenuApi.getMenuList()
})

watch(
  () => showCheckbox.value,
  () => {
    modelValue.value = showCheckbox.value ? [1139, 1138, 1224, 1] : 1139
  },
)
</script>
<template>
  <PageLayout>
    <div class="grid size-full grid-cols-2 gap-4">
      <TreeV2 :data="data" v-model="modelValue" :leafed="leafed" :show-checkbox="showCheckbox" :strictly="strictly">
        <template #header>
          <div class="size-full bg-orange-50 text-xs">v-slot:header 区域</div>
        </template>
        <template #footer>
          <el-checkbox v-model="showCheckbox">多选</el-checkbox>
          <el-checkbox v-if="showCheckbox" v-model="strictly">父子联动</el-checkbox>
          <el-checkbox v-if="showCheckbox" v-model="leafed">只返回叶子节点</el-checkbox>
        </template>
        <template #default="{ data }">
          <div class="flex items-center">{{ data.name }} - {{ data.id }}</div>
        </template>
      </TreeV2>
      <div class="flex h-full flex-col gap-4 overflow-auto">
        <el-alert type="warning" description="TODO：初始化【全选/半选】状态" show-icon />
        <el-card class="h-full flex-auto">
          <el-scrollbar> modelValue: {{ modelValue }} </el-scrollbar>
        </el-card>
      </div>
    </div>
  </PageLayout>
</template>
