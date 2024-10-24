<script lang="ts" setup>
import type { ProgressColor } from 'element-plus'

import { formatBytes } from '#/utils'

type ProgressColorWithTitle = {
  title: string
} & ProgressColor

// eslint-disable-next-line vue/require-valid-default-prop
const { data = {}, processes = [] } = defineProps<{
  data: KeyValue
  processes: KeyValue[]
}>()

const title: KeyValue = {
  total: '总内存',
  available: '可用内存',
  percent: '内存使用率',
  used: '已使用内存',
  free: '空闲内存',
  active: '活跃内存',
  inactive: '非活跃内存',
  buffers: '设备缓存大小',
  cached: '系统缓存大小',
  shared: '进程共享内存',
  slab: '内核slab缓存',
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
  if ('percent' in data) {
    status.value = colors[colors.length - 1]!
    for (const item of colors) {
      if (data.percent >= item.percentage) {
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
    <div class="mb-2"><ElText>内存使用率</ElText></div>
    <ElPopover :offset="-126" :show-arrow="false" :width="420" placement="right" trigger="hover">
      <template #reference>
        <ElProgress :color="colors" :percentage="data.percent" class="cursor-pointer" type="dashboard" />
      </template>
      <div class="flex flex-col gap-2">
        <div class="flex items-center gap-2">
          <span>检测到当前内存</span>
          <ElTag>{{ `占用 ${data.percent}%` }}</ElTag>
        </div>
        <ElCollapse
          v-model="collapsed"
          :style="{
            '--ElCollapse-header-bg-color': 'var(--el-fill-color-light)',
            '--ElCollapse-header-height': '32px',
          }">
          <ElCollapseItem name="1" title="基础信息">
            <div class="grid grid-cols-2 gap-2 text-gray-500">
              <template v-for="(value, key) in data" :key="key">
                <template v-if="key in title && key !== 'percent'">
                  <div>
                    {{ title[key] }} <span class="text-gray-400">{{ key }}</span>
                  </div>
                  <div class="text-right">{{ formatBytes(value) }}</div>
                </template>
              </template>
            </div>
          </ElCollapseItem>
          <ElCollapseItem name="3" title="内存占用TOP5进程">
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
              <ElTableColumn align="center" label="RSS" prop="rss" />
              <ElTableColumn align="center" label="NICE" prop="nice" />
              <ElTableColumn align="center" label="STATUS" prop="status" />
            </ElTable>
          </ElCollapseItem>
        </ElCollapse>
      </div>
    </ElPopover>
    <ElText :style="`color:${status.color}`">{{ formatBytes(data.used) }} / {{ formatBytes(data.total) }}</ElText>
  </div>
</template>
