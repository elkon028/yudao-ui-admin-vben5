<script setup lang="ts">
import type { NotificationItem } from '@vben/layouts'

import { Notification } from '@vben/layouts'
import { preferences } from '@vben/preferences'
import { useUserStore } from '@vben/stores'

import { SystemNotifyMessageApi } from '#/api'
import { router } from '#/router'
import { formatDateTime } from '#/utils'

interface NoticeItem extends NotificationItem {
  id?: number
}

const { polling = true } = defineProps<{ polling: boolean }>()

const userStore = useUserStore()
const unreadCount = ref(0)
const notifications = ref<NoticeItem[]>([])
const showNoticeDot = computed(() => unreadCount.value > 0)

/** 获得消息列表 */
async function fetchNoticeList() {
  const list = await SystemNotifyMessageApi.getUnreadNotifyMessageList()
  notifications.value = list.map((item) => ({
    id: item.id,
    isRead: false,
    avatar: preferences.app.defaultAvatar,
    date: formatDateTime(item.createTime) as string,
    message: item.templateContent,
    title: item.templateNickname,
  }))
}

/** 获得未读消息数 */
async function fetchUnreadCount() {
  unreadCount.value = await SystemNotifyMessageApi.getUnreadNotifyMessageCount()
}

/** 标记所有已读 */
async function markAllAsRead() {
  await SystemNotifyMessageApi.updateAllNotifyMessageRead()
  unreadCount.value = 0
  notifications.value = []
}

/** 清空通知 */
function clearNotice() {
  markAllAsRead()
}

/** 标记单个已读 */
async function markAsRead(item: NoticeItem) {
  if (!item.id) return
  await SystemNotifyMessageApi.updateNotifyMessageRead([item.id])
  await fetchUnreadCount()
  notifications.value = notifications.value.filter((n) => n.id !== item.id)
}

/** 跳转我的站内信 */
function viewAllNotice() {
  router.push({ path: '/system/notify-message' })
}

/** onToggle */
function onToggle(isOpen: boolean) {
  if (isOpen) {
    fetchNoticeList()
    fetchUnreadCount()
  }
}

onMounted(() => {
  fetchUnreadCount()
  // 轮询刷新未读数量
  setInterval(
    () => {
      if (userStore.userInfo && polling) {
        fetchUnreadCount()
      }
    },
    1000 * 60 * 2,
  )
})
</script>
<template>
  <Notification
    :dot="showNoticeDot"
    :notifications="notifications"
    @clear="clearNotice"
    @make-all="markAllAsRead"
    @view-all="viewAllNotice"
    @read="markAsRead"
    @toggle="onToggle" />
</template>
