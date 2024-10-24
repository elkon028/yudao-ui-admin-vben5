import type { Socket } from 'socket.io-client'

import { io } from 'socket.io-client'

export class Client {
  private baseUrl: string = 'localhost:3010'
  private socket: Socket

  constructor() {
    this.socket = io(this.baseUrl, {
      transports: ['websocket'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      timeout: 20_000,
      autoConnect: true,
    })
  }

  async request(type: string, data: KeyValue = {}) {
    return new Promise((resolve, reject) => {
      this.socket.emit(type, data, (event: KeyValue) => {
        if (event.error) {
          reject(event.error)
        } else {
          resolve(event)
        }
      })
    })
  }

  async createRoom(roomId: string) {
    await this.request('createRoom', { roomId }).catch((error) => {
      console.log('Create room:', error)
    })
  }

  async join(data: KeyValue) {
    try {
      const room = await this.request('join', data)
      console.log('##### JOIN ROOM #####', room)
    } catch (error) {
      console.error('Join error:', error)
    }
  }
}
