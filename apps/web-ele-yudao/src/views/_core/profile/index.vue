<script setup lang="ts">
import type { SystemUserProfile } from '#/api/system/user/profile'

import { SystemUserProfileApi } from '#/api'
import { useAuthStore } from '#/store'

import BaseInfo from './modules/base-info.vue'
import ProfileUser from './modules/profile-user.vue'
import ResetPwd from './modules/reset-pwd.vue'
import UserSocial from './modules/user-social.vue'

const authStore = useAuthStore()
const activeName = ref('basicInfo')

/** 加载个人信息 */
const profile = ref<SystemUserProfile.UserProfileRespVO>()
async function loadProfile() {
  profile.value = await SystemUserProfileApi.getUserProfile()
}

/** 刷新个人信息 */
async function refreshProfile() {
  // 加载个人信息
  await loadProfile()

  // 更新 store
  await authStore.fetchUserInfo()
}

/** 初始化 */
onMounted(loadProfile)
</script>

<template>
  <PageLayout scroll>
    <div class="flex gap-4">
      <!-- 左侧 个人信息 -->
      <ElCard class="w-2/5" header="个人信息">
        <ProfileUser :profile="profile" @success="refreshProfile" />
      </ElCard>

      <!-- 右侧 标签页 -->
      <ElCard class="w-3/5">
        <ElTabs v-model="activeName">
          <ElTabPane name="basicInfo" label="基本设置">
            <BaseInfo :profile="profile" @success="refreshProfile" />
          </ElTabPane>
          <ElTabPane name="resetPwd" label="密码设置">
            <ResetPwd />
          </ElTabPane>
          <ElTabPane name="userSocial" label="社交绑定" force-render>
            <UserSocial @update:active-name="activeName = $event" />
          </ElTabPane>
          <!-- TODO @芋艿：在线设备 -->
        </ElTabs>
      </ElCard>
    </div>
  </PageLayout>
</template>
