<script lang="ts" setup>
import type { EchartsUIType } from '#/plugins/echarts'

import { EchartsUI, useEcharts } from '#/plugins/echarts'

defineOptions({
  name: 'RedisMemorySeries',
})

const {
  memory = () => {
    return []
  },
} = defineProps<{ memory: any }>()

const chartRef = ref<EchartsUIType>()
const { renderEcharts } = useEcharts(chartRef)

onMounted(() => {
  renderEcharts({
    detail: {
      formatter: '{value} M',
      valueAnimation: true,
    },
    progress: {
      show: true,
    },
    series: [
      {
        data: memory,
        name: '已用内存',
        type: 'gauge',
      },
    ],
  })
})
</script>
<template>
  <EchartsUI ref="chartRef" />
</template>
