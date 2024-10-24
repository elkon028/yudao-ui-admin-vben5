<script lang="ts" setup>
import { io, Socket } from 'socket.io-client'

import HostCpu from './components/HostCpu.vue'
import HostDiskio from './components/HostDiskio.vue'
import HostLoadAvg from './components/HostLoadAvg.vue'
import HostMemory from './components/HostMemory.vue'
import HostNetio from './components/HostNetio.vue'

const socketUrl = `${import.meta.env.VITE_BASE_API_URL}/monitor`
const sio: Socket = io(socketUrl, {
  path: '/socket.io',
  autoConnect: true, // 是否自动连接
  reconnection: true, // 是否自动重新连接
  reconnectionAttempts: 3, // 重新连接尝试次数
  reconnectionDelay: 1000, // 重新连接延迟时间(ms)
  transports: ['websocket'], // 指定传输方式，如WebSocket
})

const loading = ref(true)
const interval = ref<number>(5000)
sio.on('connect', () => {
  const engine = sio.io.engine
  const { pause } = useIntervalFn(
    () => {
      sio.emit('message', {})
    },
    toValue(interval),
    { immediateCallback: true },
  )
  console.log('[Socket.io:monitor] connected')

  engine.on('close', (reason) => {
    pause()
    loading.value = false
    console.log('[Socket.io:monitor]', reason)
  })

  sio.on('disconnect', (reason) => {
    pause()
    loading.value = false
    console.log('[Socket.io:monitor]', reason)
  })

  sio.on('connect_error', (error) => {
    pause()
    loading.value = false
    console.log('[Socket.io:monitor]', error)
  })
})

onUnmounted(() => {
  sio.close()
})

type StatsMessage = {
  cpu_info: KeyValue
  cpu_times: KeyValue
  iostat: KeyValue
  loadavg: KeyValue
  mem_info: KeyValue
  netio: KeyValue
}

const osStats = reactive<StatsMessage>({
  netio: {},
  iostat: {},
  loadavg: {},
  cpu_times: {},
  cpu_info: {},
  mem_info: {},
})
sio.on('message', (message) => {
  loading.value = false
  const { netio, iostat, loadavg, cpu_times, cpu_info, mem_info }: StatsMessage = message
  Object.entries(netio).forEach(([key, item]) => {
    if (key in osStats.netio) {
      Object.keys(item).forEach((i) => {
        osStats.netio[key][i] = item[i]
      })
      osStats.netio[key].sentRate.push(item.sent_rate)
      osStats.netio[key].recvRate.push(item.recv_rate)
      if (osStats.netio[key].sentRate.length >= 12) {
        osStats.netio[key].sentRate.shift()
        osStats.netio[key].recvRate.shift()
      }
    } else {
      osStats.netio[key] = { ...item, sentRate: [item.sent_rate], recvRate: [item.recv_rate] }
    }
  })

  Object.entries(iostat).forEach(([key, item]) => {
    // YAxis 转为 MB
    const readBytes = Number((item.read_bytes / 1024 / 1024).toFixed(4))
    const writeBytes = Number((item.write_bytes / 1024 / 1024).toFixed(4))
    item.ioTime = Math.max(item.write_time, item.read_time)
    if (key in osStats.iostat) {
      Object.keys(item).forEach((i) => {
        osStats.iostat[key][i] = item[i]
      })
      osStats.iostat[key].readBytes.push(readBytes)
      osStats.iostat[key].writeBytes.push(writeBytes)
      if (osStats.iostat[key].readBytes.length >= 12) {
        osStats.iostat[key].readBytes.shift()
        osStats.iostat[key].writeBytes.shift()
      }
    } else {
      osStats.iostat[key] = { ...item, readBytes: [readBytes], writeBytes: [writeBytes] }
    }
  })

  osStats.loadavg = loadavg
  osStats.cpu_times = cpu_times
  osStats.cpu_info = cpu_info
  osStats.mem_info = mem_info
})
</script>

<template>
  <div class="p-4" v-loading="loading">
    <ElRow :gutter="16">
      <ElCol :span="24" class="mb-4">
        <ElCard>
          <template #header> 状态 </template>
          <div class="flex gap-6">
            <HostLoadAvg :data="{ ...osStats.loadavg, cpu_times: osStats.cpu_times }" />
            <HostCpu :data="osStats.cpu_info" />
            <HostMemory :data="osStats.mem_info" />
          </div>
        </ElCard>
      </ElCol>
      <ElCol :md="12" class="mb-4">
        <ElCard>
          <HostNetio :data="osStats.netio" />
        </ElCard>
      </ElCol>
      <ElCol :md="12" class="mb-4">
        <ElCard>
          <HostDiskio :data="osStats.iostat" />
        </ElCard>
      </ElCol>
    </ElRow>
  </div>
</template>
