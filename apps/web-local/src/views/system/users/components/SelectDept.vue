<script setup lang="ts">
import type Node from 'element-plus/es/components/tree/src/model/node'

import { deptApi } from '#/api'
import { IconArrowRight } from '#/icons'
import { arrayToTree } from '#/utils'

const deptId = defineModel<number>()
const deptList = inject('deptList', ref())

function useFetchData() {
  const loading = ref(false)
  const dataset = ref<KeyValue[]>([])
  const current = ref<KeyValue>({})

  const fetchData = async () => {
    loading.value = true
    try {
      const result = deptList.value || (await deptApi.list())
      dataset.value = arrayToTree(result, 'parent_id', (node: KeyValue) => {
        if (deptId.value === node.id) {
          current.value = node
        }
      })
    } finally {
      loading.value = false
    }
  }

  watchEffect(async () => {
    if (deptId.value && !current.value.id) {
      await fetchData()
    }
  })

  return { dataset, current, loading }
}

const { dataset, current } = useFetchData()

function onNodeClick(data: KeyValue, node: Node) {
  if (node.isLeaf) {
    current.value = data
  }
}
</script>
<template>
  <el-tree-select
    v-model="deptId"
    :data="dataset"
    :props="{ label: 'name' }"
    clearable
    filterable
    node-key="id"
    value-key="id"
    @node-click="onNodeClick">
    <template #label>
      <el-breadcrumb :separator-icon="IconArrowRight">
        <template v-for="node in current._path" :key="node.id">
          <el-breadcrumb-item>{{ node.name }}</el-breadcrumb-item>
        </template>
      </el-breadcrumb>
    </template>
  </el-tree-select>
</template>
