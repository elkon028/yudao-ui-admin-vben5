<script lang="ts" setup>
import { IconCarbonDotMark } from '#/icons'
import { EchartsPlusUI, useEchartsPlus } from '#/plugins/echarts'
import { formatBytes, getTimeAxis } from '#/utils'

const { data = {} } = defineProps<{ data: KeyValue }>()

const name = ref<string>('ALL')
const current = ref<KeyValue>({})

const options = reactive<KeyValue>({
  backgroundColor: 'transparent',
  tooltip: {
    trigger: 'axis',
    axisPointer: {
      type: 'cross',
    },
    formatter: (config: Array<KeyValue>) => {
      let result = `时间：${config[0]!.axisValue}<br />`
      config.forEach((value) => {
        const style = `display:inline-block;width:10px;height:10px;margin-rigth:10px;border-radius:50%;background: ${
          value.color
        }`
        if (value.data !== undefined) {
          result += `<span style="${style}"></span>  ${value.seriesName}：${value.data} KB/s<br>`
        }
      })
      return result
    },
  },
  legend: {
    data: ['上行', '下行'],
    show: false,
  },
  toolbox: {
    feature: {
      saveAsImage: {},
    },
  },
  grid: {
    left: '3%',
    right: '4%',
    bottom: '3%',
    containLabel: true,
  },
  xAxis: {
    type: 'category',
    boundaryGap: false,
    data: [],
  },
  yAxis: [
    {
      name: '流量 KB',
      nameTextStyle: { padding: [0, 0, 0, 0] },
      type: 'value',
    },
  ],
  series: [
    {
      name: '上行',
      type: 'line',
      smooth: true,
      showSymbol: false,
      lineStyle: { width: 0 },
      areaStyle: {},
      itemStyle: { color: '#f7b851' },
      emphasis: { focus: 'series' },
      data: [],
    },
    {
      name: '下行',
      type: 'line',
      smooth: true,
      showSymbol: false,
      lineStyle: { width: 0 },
      areaStyle: {},
      itemStyle: { color: '#52a9ff' },
      emphasis: { focus: 'series' },
      data: [],
    },
  ],
})

const chartRef = ref<null | typeof EchartsPlusUI>(null)
const { updateOptions, dispatchAction } = useEchartsPlus(chartRef, options)

watch(
  [() => name.value, () => data],
  () => {
    current.value = data[name.value]
    console.log(current.value)
    const { sentRate, recvRate } = current.value

    if (sentRate.length > 12) {
      sentRate.shift()
      recvRate.shift()
    }

    if (chartRef.value) {
      options.series[0]!.data = sentRate
      options.series[1]!.data = recvRate
      options.xAxis.data = getTimeAxis(-5000, sentRate.length)

      updateOptions(options)
    }
  },
  { deep: true },
)

const legend = ref<KeyValue>({
  上行: true,
  下行: true,
})
function legendToggleSelect(name: string) {
  dispatchAction({ type: 'legendToggleSelect', name })
  legend.value[name] = !legend.value[name]
}
</script>

<template>
  <div>
    <div class="flex items-center gap-2">
      <div class="flex-1">
        <ElText type="info">网络IO</ElText>
      </div>
      <ElText type="info">网卡</ElText>
      <ElSelect v-model="name" :style="{ '--el-select-width': '80px' }" size="small">
        <ElOption v-for="(_, key) in data" :key="key" :label="key" :value="key" />
      </ElSelect>
    </div>
    <div class="flex items-center justify-around gap-2 py-4 text-center">
      <div class="grid grid-rows-2 gap-1">
        <ElLink @click="legendToggleSelect('上行')">
          <IconCarbonDotMark :color="legend['上行'] ? '#f7b851' : '#dddddd'" width="20" />
          <ElText size="small">上行</ElText>
        </ElLink>
        <ElText>{{ current.sent_rate }} KB</ElText>
      </div>
      <div class="grid grid-rows-2 gap-1">
        <ElLink @click="legendToggleSelect('下行')">
          <IconCarbonDotMark :color="legend['下行'] ? '#52a9ff' : '#dddddd'" width="20" />
          <ElText size="small">下行</ElText>
        </ElLink>
        <ElText>{{ current.recv_rate }} KB</ElText>
      </div>
      <div class="grid grid-rows-2 gap-1">
        <ElText size="small">总发送</ElText>
        <ElText>{{ formatBytes(data.ALL?.bytes_sent) }}</ElText>
      </div>
      <div class="grid grid-rows-2 gap-1">
        <ElText size="small">总接收</ElText>
        <ElText>{{ formatBytes(data.ALL?.bytes_recv) }}</ElText>
      </div>
    </div>
    <EchartsPlusUI ref="chartRef" />
  </div>
</template>
