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
        const style = `display:inline-block;width:10px;height:10px;border-radius:50%;background: ${value.color}`
        result +=
          `<span style="${style}"></span>&nbsp;&nbsp;<span>${value.seriesName}：${value.data} MB/s` + `</span><br />`
      })
      const data = current.value
      const options = {
        read_count: '读取次数 ',
        write_count: '写入次数',
        read_merged_count: '合并读取次数',
        write_merged_count: '合并写入次数',
        read_time: '读取延迟',
        write_time: '写入延迟',
      }
      Object.entries(options).forEach(([key, value]) => {
        if (key in data) {
          const isTime = key.includes('time')

          const color = data[key] > 100 && data[key] < 1000 ? '#ff9900' : data[key] >= 1000 ? 'red' : '#20a53a'
          result += `&nbsp;&nbsp;<span style="color:${isTime ? color : ''}">${value}：${data[key]}${isTime ? ' ms' : ' 次/秒'}</span><br />`
        }
      })

      return result
    },
  },
  legend: {
    data: ['读取', '写入'],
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
      name: '单位 MB/s',
      nameTextStyle: { padding: [0, 0, 0, 0] },
      type: 'value',
    },
  ],
  series: [
    {
      name: '读取',
      type: 'line',
      smooth: true,
      showSymbol: false,
      lineStyle: { width: 0 },
      areaStyle: {},
      itemStyle: { color: '#ff4683' },
      data: [],
    },
    {
      name: '写入',
      type: 'line',
      smooth: true,
      showSymbol: false,
      lineStyle: { width: 0 },
      areaStyle: {},
      itemStyle: { color: '#6cc0cf' },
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
    const { readBytes, writeBytes } = current.value
    if (chartRef.value) {
      options.series[0]!.data = readBytes
      options.series[1]!.data = writeBytes
      options.xAxis.data = getTimeAxis(-5000, readBytes.length)

      updateOptions(options)
    }
  },
  { deep: true },
)

const legend = ref<KeyValue>({
  读取: true,
  写入: true,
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
        <ElText type="info">磁盘IO</ElText>
      </div>
      <ElText type="info">磁盘</ElText>
      <ElSelect v-model="name" :style="{ '--el-select-width': '80px' }" size="small">
        <ElOption v-for="(_, key) in data" :key="key" :label="key" :value="key" />
      </ElSelect>
    </div>
    <div class="grid grid-cols-4 gap-2 py-4 text-center">
      <div class="grid grid-rows-2 gap-1">
        <ElLink @click="legendToggleSelect('读取')">
          <IconCarbonDotMark :color="legend['读取'] ? '#ff4683' : '#dddddd'" width="20" />
          <ElText size="small">读取</ElText>
        </ElLink>
        <ElText>{{ formatBytes(current.read_bytes) }}</ElText>
      </div>
      <div class="grid grid-rows-2 gap-1">
        <ElLink @click="legendToggleSelect('写入')">
          <IconCarbonDotMark :color="legend['写入'] ? '#6cc0cf' : '#dddddd'" width="20" />
          <ElText size="small">写入</ElText>
        </ElLink>
        <ElText>{{ formatBytes(current.write_bytes) }}</ElText>
      </div>
      <div class="grid grid-rows-2 gap-1">
        <ElText size="small">每秒读写</ElText>
        <ElText>{{ `${current.read_count}/${current.write_count}` }} 次</ElText>
      </div>
      <div class="grid grid-rows-2 gap-1">
        <ElText size="small">IO延迟</ElText>
        <ElText
          :type="
            current.ioTime > 100 && current.ioTime < 1000 ? 'warning' : current.ioTime >= 1000 ? 'danger' : 'success'
          ">
          {{ current.ioTime }} ms
        </ElText>
      </div>
    </div>
    <EchartsPlusUI ref="chartRef" />
  </div>
</template>
