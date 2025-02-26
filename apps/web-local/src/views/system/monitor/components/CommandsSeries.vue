<script lang="ts" setup>
import type { EchartsUIType } from '@vben/plugins/echarts'

import { EchartsUI, useEcharts } from '@vben/plugins/echarts'

interface Props {
  stats: KeyValue[]
}

defineOptions({
  name: 'RedisCommandsSeries',
})

const props = withDefaults(defineProps<Props>(), {
  stats: () => [],
})

const chartRef = ref<EchartsUIType>()
const { renderEcharts } = useEcharts(chartRef)

onMounted(() => {
  renderEcharts({
    series: [
      {
        data: props.stats,
        label: {
          fontSize: 14,
          formatter: '{b}: {d}%',
        },
        type: 'pie',
      },
    ],
  })
})
</script>
<template>
  <EchartsUI ref="chartRef" />
</template>
