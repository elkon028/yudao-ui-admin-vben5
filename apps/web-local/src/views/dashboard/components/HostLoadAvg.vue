<script lang="ts" setup>
import type { ProgressColor } from 'element-plus'

type ProgressColorWithTitle = {
  title: string
} & ProgressColor

const {
  data = {},
  cpuTimes = {},
  // eslint-disable-next-line vue/require-valid-default-prop
  processes = [],
} = defineProps<{
  cpuTimes: KeyValue
  data: KeyValue
  processes: KeyValue[]
}>()

const title: KeyValue = {
  user: '用户级别的 CPU 时间百分比',
  system: '系统级别的 CPU 时间百分比',
  idle: '空闲状态的 CPU 时间百分比',
  iowait: '等待 I/O 操作完成的 CPU 时间百分比',
  irq: '处理硬件中断的 CPU 时间百分比',
  softirq: '处理软件中断的 CPU 时间百分比',
  guest: '运行虚拟机时使用的 CPU 时间百分比',
  steal: '当前 CPU 被其他虚拟机偷取的CPU时间百分比',
  guest_nice: '运行带有 “nice” 优先级的虚拟机时使用的CPU时间百分比',
  nice: '运行带有 “nice” 优先级的进程时使用的 CPU 时间百分比',
}
const colors: ProgressColorWithTitle[] = [
  { title: '运行堵塞', color: '#dd2f00', percentage: 90 },
  { title: '运行缓慢', color: '#ff9900', percentage: 80 },
  { title: '运行正常', color: '#20a53a', percentage: 70 },
  { title: '运行流畅', color: '#20a53a', percentage: 30 },
]
const smooth = colors[colors.length - 1]!
const status = ref<ProgressColorWithTitle>({ ...smooth })

watchEffect(() => {
  if ('one' in data) {
    status.value = colors[colors.length - 1]!
    for (const item of colors) {
      if (data.one >= item.percentage) {
        status.value = item
        break
      }
    }
  }
})
const collapsed = reactive(['1', '2', '3', '4'])
</script>
<template>
  <div class="state-data inline-flex flex-col items-center">
    <div class="mb-2"><ElText>负载状态</ElText></div>
    <ElPopover :offset="-126" :show-arrow="false" :width="420" placement="right" trigger="hover">
      <template #reference>
        <ElProgress :color="colors" :percentage="data.one" class="cursor-pointer" type="dashboard" />
      </template>
      <div class="flex flex-col gap-2">
        <div class="flex items-center gap-2">
          <span>检测到当前负载</span>
          <ElTag>{{ `运行达到 ${data.one}%` }}</ElTag>
        </div>
        <ElCollapse
          v-model="collapsed"
          :style="{
            '--ElCollapse-header-bg-color': 'var(--el-fill-color-light)',
            '--ElCollapse-header-height': '32px',
          }">
          <ElCollapseItem name="1" title="基础信息">
            <div class="text-gray-500">
              <div class="flex justify-between">
                <div>最近1/5/15分钟平均负载：</div>
                <div>
                  {{ data.one?.toFixed(2) }} / {{ data.five?.toFixed(2) }} /
                  {{ data.fifteen?.toFixed(2) }}
                </div>
              </div>
              <div class="flex justify-between">
                <div>活动进程数 / 总进程数:</div>
                <div>{{ cpuTimes.active_process }} / {{ cpuTimes.total_process }}</div>
              </div>
            </div>
          </ElCollapseItem>
          <ElCollapseItem name="2" title="更多负载信息(CPU利用率)">
            <div class="grid grid-cols-6 gap-2 text-gray-500">
              <template v-for="(value, key) in cpuTimes" :key="key">
                <template v-if="key in title">
                  <div :title="title[key]" class="col-span-2">{{ key }}</div>
                  <div>{{ value }}</div>
                </template>
              </template>
            </div>
          </ElCollapseItem>
          <ElCollapseItem name="3" title="CPU利用率TOP5进程">
            <ElTable :data="processes" size="small">
              <ElTableColumn label="USER" prop="user" />
              <ElTableColumn label="PID" prop="pid" />
              <ElTableColumn label="NAME" prop="name" />
              <ElTableColumn align="center" label="%CPU">
                <template #default="{ row }">{{ row.cpup }}%</template>
              </ElTableColumn>
              <ElTableColumn align="center" label="%MEM">
                <template #default="{ row }">{{ row.memp }}%</template>
              </ElTableColumn>
              <ElTableColumn align="center" label="NICE" prop="nice" />
              <ElTableColumn align="center" label="STATUS" prop="status" />
            </ElTable>
          </ElCollapseItem>
        </ElCollapse>
      </div>
    </ElPopover>
    <ElText :style="`color:${status.color}`">{{ status.title }}</ElText>
  </div>
</template>
