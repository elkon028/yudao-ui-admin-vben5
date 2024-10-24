import type { App, Plugin } from 'vue'

import { io, Socket } from 'socket.io-client'

declare module 'vue' {
  interface ComponentCustomProperties {
    $socket: Socket
  }
}

const SocketIoPlugin: Plugin = {
  install(app: App, options?: { url?: string }) {
    const socketUrl = options?.url || `${import.meta.env.VITE_BASE_API_URL}`
    const socket: Socket = io(socketUrl, {
      autoConnect: true, // 是否自动连接
      path: '/socket.io',
      reconnection: true, // 是否自动重新连接
      reconnectionAttempts: 3, // 重新连接尝试次数
      reconnectionDelay: 1000, // 重新连接延迟时间(ms)
      transports: ['websocket'], // 指定传输方式，如WebSocket
    })

    // 全局注册 socket
    // app.config.globalProperties.$socket = socket
    // provide / inject
    app.provide('socket', socket)

    // 监听连接事件
    socket.on('connect', () => {
      console.log('[Socket.io] connected')
    })

    socket.on('disconnect', () => {
      console.log('[Socket.io] disconnected')
    })
  },
}

export default SocketIoPlugin
