<script setup lang="ts">
import { roleApi } from '#/api'
import { Scopes } from '#/utils'

import PermissionDrawer from './components/PermissionDrawer.vue'
import RoleDialog from './components/RoleDialog.vue'

function useFetchData() {
  const loading = ref(false)
  const dataset = ref<KeyValue[]>([])

  const fetchData = async () => {
    loading.value = true
    try {
      dataset.value = await roleApi.list()
    } finally {
      loading.value = false
    }
  }

  return { dataset, fetchData, loading }
}

const { dataset, fetchData, loading } = useFetchData()

const showPerms = ref(false)
const showDialog = ref(false)
const rows = ref<KeyValue>({})

onMounted(() => {
  fetchData()
})

function onShowPermission(row: KeyValue) {
  rows.value = row
  showPerms.value = true
}

function onShowDialog(row: KeyValue) {
  rows.value = row
  showDialog.value = true
}

function onUpdate(role: KeyValue) {
  if (role) {
    const index = dataset.value.findIndex((item) => item.id === role.id)
    if (index === -1) {
      dataset.value.unshift(role)
    } else {
      dataset.value.splice(index, 1, role)
    }
  }
}
async function onRemove(row: KeyValue) {
  try {
    await ElMessageBox.confirm(`你确定要删除角色[${row.name}]吗?`, 'Warning', {
      type: 'warning',
    })
    await roleApi.delete(row.id)
    const index = dataset.value.findIndex((item) => item.id === row.id)
    dataset.value.splice(index, 1)
    ElMessage.success('操作成功')
  } catch {
    //
  }
}
</script>
<template>
  <Page grow>
    <template #search>
      <el-button type="primary" @click="onShowDialog({})"> 创建角色 </el-button>
    </template>
    <RoleDialog v-model="showDialog" :rows="rows" @submit="onUpdate" />
    <PermissionDrawer v-model="showPerms" :rows="rows" @submit="onUpdate" />
    <el-table :data="dataset" height="100%" v-loading="loading">
      <el-table-column align="center" label="ID" prop="id" width="60" />
      <el-table-column align="center" label="角色编码" prop="code" />
      <el-table-column label="角色名称" prop="name" />
      <el-table-column align="center" label="菜单权限">
        <template #default="{ row }">
          <StatusBool :status="Scopes.verifyMenus(row.scope)" :text="['自定义', '不限制']" />
        </template>
      </el-table-column>
      <el-table-column align="center" label="接口权限">
        <template #default="{ row }">
          <StatusBool :status="Scopes.verifyApi(row.scope)" :text="['自定义', '不限制']" />
        </template>
      </el-table-column>
      <el-table-column label="状态">
        <template #default="{ row }">
          {{ row.status ? '正常' : '停用' }}
        </template>
      </el-table-column>
      <el-table-column label="描述" prop="remark" />
      <el-table-column align="center" fixed="right" label="操作" width="160">
        <template #default="{ row }">
          <ElLink :disabled="row.id === 1" type="warning" @click="onShowPermission(row)">权限</ElLink>
          <el-divider direction="vertical" />
          <ElLink :disabled="row.id === 1" type="primary" @click="onShowDialog(row)">编辑</ElLink>
          <el-divider direction="vertical" />
          <ElLink :disabled="row.id <= 3" type="danger" @click="onRemove(row)">删除</ElLink>
        </template>
      </el-table-column>
    </el-table>
  </Page>
</template>
