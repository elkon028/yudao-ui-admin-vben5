<script setup>
import { logsApi } from '#/api'

function useFetchData() {
  const loading = ref(false)
  const dataset = ref([])
  const pager = ref()

  const fetchData = async (page) => {
    loading.value = true
    try {
      page = page || 1
      const result = await logsApi.login({ page })
      dataset.value = result.items
      pager.value = result.meta
    } finally {
      loading.value = false
    }
  }

  return { dataset, fetchData, loading, pager }
}

const { dataset, fetchData, loading, pager } = useFetchData()

onMounted(() => {
  fetchData()
})
</script>
<template>
  <Page grow>
    <el-table :data="dataset" height="100%" v-loading="loading">
      <el-table-column align="center" label="ID" prop="id" width="60" />
      <el-table-column label="用户" prop="username" />
      <el-table-column label="IP" prop="ipaddr" />
      <el-table-column label="OS" prop="os" />
      <el-table-column label="国家" prop="country" />
      <el-table-column label="省份" prop="region" />
      <el-table-column label="城市" prop="city" />
      <el-table-column label="浏览器" prop="browser" />
      <el-table-column label="设备" prop="device" />
      <el-table-column label="信息">
        <template #default="{ row }">
          <el-text :type="row.status ? 'success' : 'danger'">{{ row.msg }}</el-text>
        </template>
      </el-table-column>
      <el-table-column label="时间" prop="login_time" />
    </el-table>
    <template #footer>
      <Pager :pager="pager" @change="fetchData" />
    </template>
  </Page>
</template>
