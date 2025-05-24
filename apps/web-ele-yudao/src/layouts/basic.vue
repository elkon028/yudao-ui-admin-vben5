<script lang="ts" setup>
import type { NotificationItem } from '@vben/layouts'

import { computed, ref, watch } from 'vue'

import { AuthenticationLoginExpiredModal } from '@vben/common-ui'
import { VBEN_DOC_URL, VBEN_GITHUB_URL } from '@vben/constants'
import { useWatermark } from '@vben/hooks'
import { BookOpenText, CarbonUserProfile, CircleHelp, MdiGithub } from '@vben/icons'
import { BasicLayout, LockScreen, Notification, UserDropdown } from '@vben/layouts'
import { preferences } from '@vben/preferences'
import { useAccessStore, useUserStore } from '@vben/stores'
import { openWindow } from '@vben/utils'

import { $t } from '#/locales'
import { router } from '#/router'
import { useAuthStore } from '#/store'
import LoginForm from '#/views/_core/authentication/login.vue'

import TenantDropdown from './components/TenantDropdown.vue'

const userStore = useUserStore()
const authStore = useAuthStore()
const accessStore = useAccessStore()
const { destroyWatermark, updateWatermark } = useWatermark()
const notifications = ref<NotificationItem[]>([])
const showDot = computed(() => notifications.value.some((item) => !item.isRead))

const menus = computed(() => [
  {
    icon: CarbonUserProfile,
    text: $t('ui.widgets.profile'),
    handler: () => {
      router.push({ name: 'Profile' })
    },
  },
  {
    handler: () => {
      openWindow(VBEN_DOC_URL, {
        target: '_blank',
      })
    },
    icon: BookOpenText,
    text: $t('ui.widgets.document'),
  },
  {
    handler: () => {
      openWindow(VBEN_GITHUB_URL, {
        target: '_blank',
      })
    },
    icon: MdiGithub,
    text: 'GitHub',
  },
  {
    handler: () => {
      openWindow(`${VBEN_GITHUB_URL}/issues`, {
        target: '_blank',
      })
    },
    icon: CircleHelp,
    text: $t('ui.widgets.qa'),
  },
])

const avatar = computed(() => {
  return userStore.userInfo?.avatar ?? preferences.app.defaultAvatar
})

async function handleLogout() {
  await authStore.logout(false)
}

function handleNoticeClear() {
  notifications.value = []
}

function handleMakeAll() {
  notifications.value.forEach((item) => (item.isRead = true))
}

watch(
  () => preferences.app.watermark,
  async (enable) => {
    if (enable) {
      await updateWatermark({
        content: `${userStore.userInfo?.username} - ${userStore.userInfo?.realName}`,
      })
    } else {
      destroyWatermark()
    }
  },
  {
    immediate: true,
  },
)
</script>

<template>
  <BasicLayout @clear-preferences-and-logout="handleLogout">
    <template #user-dropdown>
      <UserDropdown
        :avatar
        :menus
        :text="userStore.userInfo?.nickname"
        :description="userStore.userInfo?.email"
        :tag-text="userStore.userInfo?.username"
        @logout="handleLogout" />
    </template>
    <template #notification>
      <Notification
        :dot="showDot"
        :notifications="notifications"
        @clear="handleNoticeClear"
        @make-all="handleMakeAll" />
    </template>
    <template #extra>
      <AuthenticationLoginExpiredModal v-model:open="accessStore.loginExpired" :avatar>
        <LoginForm />
      </AuthenticationLoginExpiredModal>
    </template>
    <template #lock-screen>
      <LockScreen :avatar @to-login="handleLogout" />
    </template>
    <template #header-right-1>
      <TenantDropdown class="w-30 mr-2" />
    </template>
  </BasicLayout>
</template>
