<script setup>
import { logsApi } from '#/api'

function useFetchData() {
  const loading = ref(false)
  const dataset = ref([])
  const pager = ref()
  const param = reactive({ status: -1 })

  const fetchData = async (page = 1) => {
    loading.value = true
    try {
      param.page = page || 1
      const result = await logsApi.opera({ ...param, status: param.status === -1 ? undefined : param.status })
      dataset.value = result.items
      pager.value = result.meta
    } catch {
      //
    } finally {
      loading.value = false
    }
  }

  return { dataset, fetchData, loading, pager, param }
}

const { dataset, fetchData, loading, pager, param } = useFetchData()

onMounted(() => {
  fetchData()
})

async function onClean() {
  await logsApi.operaClean()
  await fetchData()
}
</script>
<template>
  <Page grow>
    <template #search>
      <el-radio-group v-model="param.status" @change="fetchData()">
        <el-radio-button :value="-1">不限</el-radio-button>
        <el-radio-button :value="true">成功</el-radio-button>
        <el-radio-button :value="false">失败</el-radio-button>
      </el-radio-group>
      <el-input v-model="param.keyword" clearable placeholder="搜索用户、标题" />
      <el-date-picker
        v-model="param.daterange"
        end-placeholder="结束日期"
        format="YYYY-MM-DD"
        start-placeholder="开始日期"
        type="daterange"
        value-format="YYYY-MM-DD" />
      <el-button type="primary" @click="fetchData()">搜索</el-button>
      <el-button type="warning" @click="onClean()">清空</el-button>
    </template>
    <el-table :data="dataset" height="100%" table-layout="auto" v-loading="loading">
      <el-table-column align="center" label="ID" prop="id" width="60" />
      <el-table-column label="用户" prop="username" />
      <el-table-column align="center" label="状态">
        <template #default="{ row }">
          <StatusBool :status="row.status" />
        </template>
      </el-table-column>
      <el-table-column align="center" label="Code" prop="code" />
      <el-table-column label="IP" prop="ipaddr" />
      <el-table-column label="设备/OS/浏览器">
        <template #default="{ row }">
          <div>
            <span>{{ row.device }}</span>
          </div>
          <div>
            <span>{{ row.osname }}</span>
          </div>
          <div>
            <span>{{ row.browser }}</span>
          </div>
        </template>
      </el-table-column>
      <el-table-column label="方法/路径">
        <template #default="{ row }">
          <div>
            <span>{{ row.method }}</span>
          </div>
          <div>
            <span>{{ row.path }}</span>
          </div>
        </template>
      </el-table-column>
      <el-table-column label="参数" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.args }}
        </template>
      </el-table-column>
      <el-table-column label="信息">
        <template #default="{ row }">
          <div>
            <span>{{ row.title }}</span>
          </div>
          <div>
            <span>{{ row.msg }}</span>
          </div>
        </template>
      </el-table-column>
      <el-table-column label="耗时ms" prop="cost_time" />
      <el-table-column align="center" label="时间" prop="opera_time" width="120" />
    </el-table>
    <template #footer>
      <Pager :pager="pager" @change="fetchData" />
    </template>
  </Page>
</template>
