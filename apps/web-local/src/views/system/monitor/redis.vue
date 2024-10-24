<script lang="ts" setup>
import { monitorApi } from '#/api'

import CommandsSeries from './components/CommandsSeries.vue'
import MemorySeries from './components/MemorySeries.vue'

function useFetchData() {
  const loading = ref(false)
  const redisInfo = ref<KeyValue>({})
  const redisStats = ref<KeyValue[]>([])

  const fetchData = async () => {
    loading.value = true
    try {
      const result = await monitorApi.redis()
      redisInfo.value = result.info
      redisStats.value = result.stats
    } finally {
      loading.value = false
    }
  }

  fetchData()

  return { loading, redisInfo, redisStats }
}

const { loading, redisInfo, redisStats } = useFetchData()

const showData = computed<KeyValue[]>(() => [
  {
    label: '版本',
    value: redisInfo.value?.redis_version,
  },
  {
    label: '操作系统',
    value: redisInfo.value?.os,
  },
  {
    label: '架构',
    value: redisInfo.value?.arch_bits,
  },
  {
    label: '模式',
    value: redisInfo.value?.redis_mode,
  },
  {
    label: '角色',
    value: redisInfo.value?.role,
  },
  {
    label: '已分配内存',
    value: redisInfo.value?.used_memory_human,
  },
  {
    label: '可接受连接数',
    value: redisInfo.value?.total_connections_received,
  },
  {
    label: '连接数',
    value: redisInfo.value?.blocked_clients,
  },
  {
    label: '已拒绝连接',
    value: redisInfo.value?.rejected_connections,
  },
  {
    label: '已执行命令',
    value: redisInfo.value?.total_commands_processed,
  },
  {
    label: '查询次数',
    value: Number(redisInfo.value?.keyspace_hits) + Number(redisInfo.value?.keyspace_misses),
  },
  {
    label: 'Keys数量',
    value: redisInfo.value?.keys_num,
  },
  {
    label: 'CPU消耗',
    value: redisInfo.value?.used_cpu_sys,
  },
  {
    label: '后台CPU占用',
    value: redisInfo.value?.used_cpu_sys_children,
  },
  {
    label: '运行时间',
    value: redisInfo.value?.uptime_in_seconds,
  },
])

const usedMemory = ref<number>(0)
const redisUsedMemory = computed(() => [
  {
    name: '已用内存',
    value: usedMemory.value,
  },
])

watch(redisInfo, (val) => {
  usedMemory.value = Number.parseFloat((Number(val.used_memory) / 1024 / 1024).toFixed(2))
})
</script>
<template>
  <div class="grid gap-4 p-4" v-loading="loading">
    <ElCard>
      <template #header>
        <span>基础信息</span>
      </template>
      <ElDescriptions>
        <template v-for="item in showData" :key="item.label">
          <ElDescriptionsItem :label="item.label" label-class-name="w-[100px]">
            {{ item.value }}
          </ElDescriptionsItem>
        </template>
      </ElDescriptions>
    </ElCard>

    <ElRow :gutter="20">
      <ElCol :span="12">
        <ElCard>
          <template #header>
            <span>命令统计</span>
          </template>
          <CommandsSeries v-if="!loading" :stats="redisStats" />
        </ElCard>
      </ElCol>
      <ElCol :span="12">
        <ElCard>
          <template #header>
            <span>内存统计</span>
          </template>
          <MemorySeries v-if="!loading" :memory="redisUsedMemory" />
        </ElCard>
      </ElCol>
    </ElRow>
  </div>
</template>
