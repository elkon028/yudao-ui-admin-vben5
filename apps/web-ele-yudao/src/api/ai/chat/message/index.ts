import type { EventSourceMessage } from '@microsoft/fetch-event-source'

import { useAccessStore } from '@vben/stores'

import { fetchEventSource } from '@microsoft/fetch-event-source'

import { requestClient } from '#/api/request'

// 聊天VO
export interface ChatMessageVO {
  id: number // 编号
  conversationId: number // 对话编号
  type: string // 消息类型
  userId: string // 用户编号
  roleId: string // 角色编号
  model: number // 模型标志
  modelId: number // 模型编号
  content: string // 聊天内容
  tokens: number // 消耗 Token 数量
  createTime: Date // 创建时间
  roleAvatar: string // 角色头像
  userAvatar: string // 创建时间
}

// AI chat 聊天
export const ChatMessageApi = {
  // 消息列表
  getChatMessageListByConversationId: async (conversationId: null | number) => {
    return await requestClient.get(`/ai/chat/message/list-by-conversation-id?conversationId=${conversationId}`)
  },

  // 发送 Stream 消息
  // 为什么不用 axios 呢？因为它不支持 SSE 调用
  sendChatMessageStream: async (
    conversationId: number,
    content: string,
    ctrl: AbortController,
    enableContext: boolean,
    onMessage: (event: EventSourceMessage) => void,
    onError: (err: any) => void,
    onClose: () => void,
  ) => {
    const accessStore = useAccessStore()
    return fetchEventSource(`${import.meta.env.VITE_BASE_URL}/ai/chat/message/send-stream`, {
      method: 'post',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessStore.accessToken}`,
      },
      openWhenHidden: true,
      body: JSON.stringify({
        conversationId,
        content,
        useContext: enableContext,
      }),
      onmessage: onMessage,
      onerror: onError,
      onclose: onClose,
      signal: ctrl.signal,
    })
  },

  // 删除消息
  deleteChatMessage: async (id: string) => {
    return await requestClient.delete(`/ai/chat/message/delete?id=${id}`)
  },

  // 删除指定对话的消息
  deleteByConversationId: async (conversationId: number) => {
    return await requestClient.delete(`/ai/chat/message/delete-by-conversation-id?conversationId=${conversationId}`)
  },

  // 获得消息分页
  getChatMessagePage: async (params: any) => {
    return await requestClient.get('/ai/chat/message/page', { params })
  },

  // 管理员删除消息
  deleteChatMessageByAdmin: async (id: number) => {
    return await requestClient.delete(`/ai/chat/message/delete-by-admin?id=${id}`)
  },
}
