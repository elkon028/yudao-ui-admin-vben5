<script lang="ts" setup>
import type { ProgressColor } from 'element-plus'

import { formatBytes } from '#/utils'

type ProgressColorWithTitle = ProgressColor & {
  title: string
}

const { data = {} } = defineProps<{
  data: KeyValue
}>()

const colors: ProgressColorWithTitle[] = [
  { title: '运行堵塞', color: '#dd2f00', percentage: 90 },
  { title: '运行缓慢', color: '#ff9900', percentage: 80 },
  { title: '运行正常', color: '#20a53a', percentage: 70 },
  { title: '运行流畅', color: '#20a53a', percentage: 30 },
]
const smooth = colors[colors.length - 1]!
const status = ref<ProgressColorWithTitle>({ ...smooth })

watchEffect(() => {
  if ('used' in data) {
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
    <div class="mb-2">
      <ElText>{{ data.mountpoint }}</ElText>
    </div>
    <ElPopover :offset="-126" :show-arrow="false" :width="420" placement="right" trigger="hover">
      <template #reference>
        <ElProgress :color="colors" :percentage="data.percent" class="cursor-pointer" type="dashboard" />
      </template>
      <div class="flex flex-col gap-2">
        <div class="flex items-center gap-2">
          <span>检测到当前磁盘</span>
          <ElTag>{{ `空间占用 ${data.percent}%` }}</ElTag>
        </div>
        <ElCollapse
          v-model="collapsed"
          :style="{
            '--ElCollapse-header-bg-color': 'var(--el-fill-color-light)',
            '--ElCollapse-header-height': '32px',
          }">
          <ElCollapseItem name="1" title="基础信息">
            <div class="grid grid-cols-2 gap-1 text-gray-500">
              <div>类型: {{ data.fstype }}</div>
              <div>挂载点: {{ data.mountpoint }}</div>
              <div class="col-span-2">设备: {{ data.device }}</div>
              <div>可用: {{ formatBytes(data.free) }}</div>
              <div>总共: {{ formatBytes(data.total) }}</div>
              <div>已用: {{ formatBytes(data.used) }}</div>
              <div>系统占用: 9.33G</div>
            </div>
          </ElCollapseItem>
          <ElCollapseItem name="2" title="更多磁盘信息"> dd </ElCollapseItem>
        </ElCollapse>
      </div>
    </ElPopover>
    <ElText :style="`color:${status.color}`">{{ formatBytes(data.used) }} / {{ formatBytes(data.total) }}</ElText>
  </div>
</template>
