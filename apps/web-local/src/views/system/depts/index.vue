<script setup lang="ts">
import { deptApi } from '#/api'
import { arrayToTree } from '#/utils'

import DeptDialog from './components/DeptDialog.vue'

function useFetchData() {
  const loading = ref(false)
  const dataset = ref<KeyValue[]>([])

  const fetchData = async () => {
    loading.value = true
    try {
      const result = await deptApi.list()
      dataset.value = arrayToTree(result)
    } finally {
      loading.value = false
    }
  }

  return { dataset, fetchData, loading }
}

const { dataset, fetchData, loading } = useFetchData()
const showDialog = ref(false)
const rows = ref<KeyValue>({})

onMounted(() => {
  fetchData()
})

function onShowDialog(row: KeyValue) {
  rows.value = row
  showDialog.value = true
}

async function setStatus(row: KeyValue) {
  try {
    row.loading = true
    await deptApi.status({ id: row.id, status: row.status })
    ElMessage.success('操作成功')
  } catch {
    //
  } finally {
    row.loading = false
  }
}

async function onRemove(row: KeyValue) {
  try {
    await ElMessageBox.confirm(`你确定要删除部门[${row.name}]吗?`, 'Warning', {
      type: 'warning',
    })
    row.loading = true
    await deptApi.delete(row.id)
    const index = dataset.value.findIndex((item) => item.id === row.id)
    dataset.value.splice(index, 1)
    ElMessage.success('操作成功')
  } catch {
    //
  } finally {
    row.loading = false
  }
}
</script>
<template>
  <Page grow>
    <template #search>
      <el-button type="primary" @click="onShowDialog({})"> 创建部门 </el-button>
    </template>
    <DeptDialog v-model="showDialog" :rows="rows" @submit="fetchData" />
    <el-table :data="dataset" :indent="32" height="100%" row-key="id" v-loading="loading">
      <el-table-column label="ID" prop="id" />
      <el-table-column label="名称" prop="name" />
      <el-table-column align="center" label="下级" prop="_count" />
      <el-table-column label="负责人" prop="leader" />
      <el-table-column label="邮箱" prop="email" />
      <el-table-column label="手机号" prop="phone" />
      <el-table-column align="center" label="排序值" prop="sort" />
      <el-table-column align="center" fixed="right" label="启用状态" width="100">
        <template #default="{ row }">
          <ElSwitch
            v-model="row.status"
            :loading="row.loading"
            active-text="是"
            inactive-text="否"
            inline-prompt
            @change="setStatus(row)" />
        </template>
      </el-table-column>
      <el-table-column align="center" fixed="right" label="操作" width="120">
        <template #default="{ row }">
          <div v-loading="row.loading">
            <ElLink type="primary" @click="onShowDialog(row)">编辑</ElLink>
            <el-divider direction="vertical" />
            <ElLink type="danger" @click="onRemove(row)">删除</ElLink>
          </div>
        </template>
      </el-table-column>
    </el-table>
  </Page>
</template>
