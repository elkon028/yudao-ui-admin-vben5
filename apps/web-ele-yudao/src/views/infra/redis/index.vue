<script lang="ts" setup>
import type { InfraRedis } from '#/api'

import { InfraRedisApi } from '#/api'

import Commands from './modules/commands.vue'
import Info from './modules/info.vue'
import Memory from './modules/memory.vue'

const loading = ref(false)
const redisData = ref<InfraRedis.RedisMonitorInfo>()

onMounted(async () => {
  loading.value = true
  redisData.value = await InfraRedisApi.getRedisMonitorInfo()
  loading.value = false
})
</script>

<template>
  <PageLayout v-loading="loading" scroll>
    <ElCard header="Redis 概览">
      <Info :redis-data="redisData" />
    </ElCard>

    <div class="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
      <ElCard header="内存使用">
        <Memory :redis-data="redisData" />
      </ElCard>

      <ElCard header="命令统计">
        <Commands :redis-data="redisData" />
      </ElCard>
    </div>
  </PageLayout>
</template>
