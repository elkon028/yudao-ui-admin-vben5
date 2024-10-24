<script setup lang="ts">
import { roleApi } from '#/api'

const roles = defineModel<KeyValue[]>()
const roleList = inject('roleList', ref())

function useFetchData() {
  const loading = ref(false)
  const dataset = ref<KeyValue[]>([])

  const fetchData = async () => {
    loading.value = true
    try {
      dataset.value = roleList.value || (await roleApi.list())
    } finally {
      loading.value = false
    }
  }

  return { dataset, fetchData, loading }
}

const { dataset, fetchData } = useFetchData()

onMounted(() => {
  fetchData()
})
</script>
<template>
  <el-select v-model="roles" :multiple-limit="2" clearable multiple value-key="id">
    <template v-for="role in dataset" :key="role.id">
      <el-option :label="role.name" :value="role" />
    </template>
  </el-select>
</template>
