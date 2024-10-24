<script lang="ts" setup>
import type { ProgressColor } from 'element-plus'

type ProgressColorWithTitle = {
  title: string
} & ProgressColor

const { data = {} } = defineProps<{
  data: KeyValue
  processes: KeyValue[]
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
      if (data.used >= item.percentage) {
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
    <div class="mb-2"><ElText>CPU使用率</ElText></div>
    <ElPopover :offset="-126" :show-arrow="false" :width="420" placement="right" trigger="hover">
      <template #reference>
        <ElProgress :color="colors" :percentage="data.used" class="cursor-pointer" type="dashboard" />
      </template>
      <div class="flex flex-col gap-2">
        <div class="flex items-center gap-2">
          <span>检测到当前CPU</span>
          <ElTag>{{ `占用 ${data.used}%` }}</ElTag>
        </div>
        <ElCollapse
          v-model="collapsed"
          :style="{
            '--ElCollapse-header-bg-color': 'var(--el-fill-color-light)',
            '--ElCollapse-header-height': '32px',
          }">
          <ElCollapseItem name="1" title="基础信息">
            <div class="text-gray-500">
              <div>{{ data.brand }}</div>
              <div>
                {{ data.count }}个物理CPU，{{ data.physical_count }}个物理核心，{{ data.logical_count }}个逻辑核心
              </div>
            </div>
          </ElCollapseItem>
          <ElCollapseItem name="2" title="核心利用率">
            <div class="grid max-h-[180px] grid-cols-3 gap-1 overflow-y-auto text-gray-500">
              <template v-for="(value, idx) in data.percpu" :key="idx">
                <template v-if="idx % 2 === 0">
                  <div class="col-span-2">核心 {{ idx + 1 }} | {{ idx + 2 }} 占用</div>
                  <div>{{ value.toFixed(2) }}% | {{ data.percpu[idx + 1].toFixed(2) }}%</div>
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
    <ElText :style="`color:${status.color}`">{{ data.logical_count }} 核心</ElText>
  </div>
</template>
