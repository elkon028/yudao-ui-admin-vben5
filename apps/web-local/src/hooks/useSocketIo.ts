import { Manager } from 'socket.io-client'

import { Logger } from '#/utils'

const manager: Manager = new Manager(`${import.meta.env.VITE_BASE_API_URL}`, {
  path: '/socket.io',
  autoConnect: true, // 是否自动连接
  reconnection: true, // 是否自动重新连接
  reconnectionAttempts: 3, // 重新连接尝试次数
  reconnectionDelay: 1000, // 重新连接延迟时间(ms)
  transports: ['websocket'], // 指定传输方式，如WebSocket
})

manager.on('open', () => {
  Logger.prettyPrimary('Socket.io', 'Opend!')
})

manager.on('error', (err) => {
  Logger.prettyError('Socket.io', err)
})

manager.on('close', (reason) => {
  Logger.prettyInfo('Socket.io', reason)
})

export const useSocketIo = () => {
  return manager
}
