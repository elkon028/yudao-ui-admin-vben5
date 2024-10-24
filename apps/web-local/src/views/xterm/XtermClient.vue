<script setup lang="ts">
import type { Socket } from 'socket.io-client'

import { FitAddon } from '@xterm/addon-fit'
import { WebLinksAddon } from '@xterm/addon-web-links'
import { WebglAddon } from '@xterm/addon-webgl'
import { Terminal } from '@xterm/xterm'
import { io } from 'socket.io-client'

import '@xterm/xterm/css/xterm.css'

defineOptions({
  name: 'XtermClient',
})

const props = defineProps<{ host: SSHConnectType }>()
const termRef = ref<HTMLElement | null>(null)

const createTerminal = (socket: Socket, el: HTMLElement) => {
  const term = new Terminal({
    cursorBlink: true,
    cursorStyle: 'underline',
    fontFamily: "'MesloLGS NF', Monaco, Menlo, Consolas, 'Courier New', monospace",
    fontSize: 13,
    scrollback: 999_999,
    theme: {
      foreground: '#c7c7c7',
      background: '#181d28',
    },
  })

  // 安装插件
  const fitAddon = new FitAddon()
  const webLinksAddon = new WebLinksAddon()
  const webGlAddon = new WebglAddon()

  term.loadAddon(fitAddon)
  term.loadAddon(webGlAddon)
  term.loadAddon(webLinksAddon)

  term.open(el)
  term.focus()

  webGlAddon.onContextLoss(() => {
    webGlAddon.dispose()
  })

  // 监听终端 resize 事件 - 同步到 socket
  term.onResize(({ cols, rows }) => {
    socket.emit('resize', [cols, rows])
  })

  // 监听容器 resize 事件 - 更新终端
  const resizeObserver = new ResizeObserver(() => {
    fitAddon.fit()
  })
  resizeObserver.observe(el)

  // 所有用户输入 - 传输到 socket
  term.onData((data) => {
    socket?.emit('data', data)
  })

  return term
}

const useSSHClient = () => {
  const socket = ref<Socket>()
  const term = ref<Terminal>()
  const loading = ref(false)
  watchEffect(() => {
    if (props.host && termRef.value) {
      loading.value = true
      const title = `[WebSSH-${props.host.hostname}]`
      socket.value?.close()
      socket.value = io(`${import.meta.env.VITE_BASE_API_URL}/webssh`, {
        path: '/socket.io',
        autoConnect: true, // 是否自动连接
        reconnection: true, // 是否自动重新连接
        reconnectionAttempts: 3, // 重新连接尝试次数
        reconnectionDelay: 1000, // 重新连接延迟时间(ms)
        transports: ['websocket'], // 指定传输方式，如WebSocket
      })
      socket.value.on('connect', () => {
        console.info(title, 'Connected!')
        term.value?.dispose()
        term.value = createTerminal(socket.value!, termRef.value!)
        socket.value?.emit('login', props.host)
        loading.value = false
      })

      socket.value.on('disconnect', (reason) => {
        console.info(title, 'Disconnected', reason)
        term.value?.dispose()
        loading.value = false
      })

      socket.value.on('connect_error', (error) => {
        console.error(title, 'Error', error)
        term.value?.dispose()
        loading.value = false
      })

      socket.value.on('data', (data) => {
        if (!data) return
        console.log(title, 'Received:', data)
        term.value?.write(new Uint8Array(data))
      })
    }
  })

  return { loading, socket, term }
}

const { socket, term, loading } = useSSHClient()

onUnmounted(() => {
  socket.value?.close()
  term.value?.dispose()
})
</script>
<template>
  <div class="xterm-container" v-loading="loading">
    <div ref="termRef" class="xterm-element"></div>
  </div>
</template>
<style lang="scss" scoped>
.xterm-container {
  width: 100%;
  height: 100%;
  padding: 10px;
  background: #181d28;

  .xterm-element {
    width: 100%;
    height: 100%;
  }

  ::v-deep(.xterm) {
    .xterm-viewport::-webkit-scrollbar {
      width: 4px;
    }
  }
}
</style>
