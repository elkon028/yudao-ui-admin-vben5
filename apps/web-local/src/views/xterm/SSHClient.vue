<script setup lang="ts">
import { FitAddon } from '@xterm/addon-fit'
import { WebLinksAddon } from '@xterm/addon-web-links'
import { WebglAddon } from '@xterm/addon-webgl'
import { Terminal } from '@xterm/xterm'

import '@xterm/xterm/css/xterm.css'

defineOptions({
  name: 'SSHClient',
})

const props = defineProps<{ host: SSHConnectType }>()

interface XTermClientType {
  close: Fn
  term: Terminal | undefined
  loading: boolean
}

const termRef = ref<HTMLElement | null>(null)

const createTerminal = (socket: WebSocket, el: HTMLElement) => {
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
    socket.send(JSON.stringify({ resize: [cols, rows] }))
  })

  // 监听容器 resize 事件 - 更新终端
  const resizeObserver = new ResizeObserver(() => {
    fitAddon.fit()
  })
  resizeObserver.observe(el)

  // 所有用户输入 - 传输到 socket
  term.onData((data) => {
    socket?.send(JSON.stringify({ data }))
  })

  return term
}

const useSSHClient = () => {
  const client = reactive<XTermClientType>({
    close: () => {},
    term: undefined,
    loading: false,
  })

  watchEffect(() => {
    if (props.host && termRef.value) {
      client.loading = true
      const title = `[WebSSH-${props.host.hostname}]`
      const { close } = useWebSocket(`${import.meta.env.VITE_BASE_API_URL}/webssh`, {
        autoClose: true,
        autoReconnect: {
          retries: 3,
          delay: 1000,
          onFailed() {
            console.info(title, 'Failed to connect WebSocket after 3 retries')
          },
        },
        onConnected: (ws: WebSocket) => {
          console.info(title, 'Connected!')
          ws.send(JSON.stringify({ login: props.host }))
          client.term?.dispose()
          client.term = createTerminal(ws, termRef.value!)
          client.loading = false
        },
        onDisconnected: (_: WebSocket, event: CloseEvent) => {
          console.info(title, 'Disconnected', event.reason)
          client.term?.dispose()
          client.loading = false
        },
        onError: (_: WebSocket, event: Event) => {
          console.error(title, 'Error', event)
          client.term?.dispose()
          client.loading = false
        },
        onMessage: async (_: WebSocket, event: MessageEvent) => {
          if (!event.data) return
          if (event.data instanceof Blob) {
            try {
              const arrayBuffer = await event.data.arrayBuffer()
              const uint8Array = new Uint8Array(arrayBuffer)
              client.term?.write(uint8Array)
            } catch (error) {
              console.error(title, 'Error reading blob:', error)
            }
          } else {
            try {
              const { status, msg } = JSON.parse(event.data)
              if (status === 'error') {
                client.term?.writeln(`\u001B[31m${msg}\u001B[0m`)
              } else if (status === 'success') {
                client.term?.writeln(`\u001B[32m${msg}\u001B[0m`)
              } else {
                client.term?.writeln(msg)
              }
            } catch {}
          }
        },
      })
      client.close = close
    }
  })

  return { client }
}

const { client } = useSSHClient()

onUnmounted(() => {
  client.close()
})
</script>
<template>
  <div class="xterm-container" v-loading="client.loading">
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
