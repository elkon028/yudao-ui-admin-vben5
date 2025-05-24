<script setup lang="ts">
import type { SystemUserProfile } from '#/api'

import { preferences } from '@vben/preferences'

import { SystemUserProfileApi } from '#/api'
import { useUpload } from '#/components/Upload/use-upload'
import { formatDateTime } from '#/utils'

const props = defineProps<{
  profile?: SystemUserProfile.UserProfileRespVO
}>()

const emits = defineEmits(['success'])

const avatar = computed(() => props.profile?.avatar || preferences.app.defaultAvatar)

// TODO @puhui999：头像上传没跑通
async function handelUpload(blob: Blob, filename: string, modelApi: any) {
  try {
    modelApi.lock(true)
    // 1. 上传头像，获取 URL
    const { httpRequest } = useUpload()
    // 将 Blob 转换为 File
    const file = new File([blob], filename, { type: blob.type })
    const avatar = await httpRequest(file)
    // 2. 更新用户头像
    await SystemUserProfileApi.updateUserProfile({ avatar })
    emits('success')
  } finally {
    modelApi.unlock()
    modelApi.close()
  }
}
</script>

<template>
  <div v-if="profile">
    <div class="flex items-center gap-8">
      <CropperAvatar v-model="avatar" :size="80" @submit="handelUpload" />
      <div class="flex flex-col gap-2">
        <div class="flex items-center gap-2">
          <Icon icon="carbon:user" />
          <div>{{ profile.username }}</div>
        </div>
        <div class="flex items-center gap-2">
          <Icon icon="carbon:phone" />
          <div>{{ profile.mobile }}</div>
        </div>
        <div class="flex items-center gap-2">
          <Icon icon="carbon:email" />
          <div>{{ profile.email }}</div>
        </div>
      </div>
    </div>
    <ul class="mt-4 text-sm">
      <li class="border-border flex items-center gap-2 border-t py-3">
        <Icon icon="carbon:user-role" />
        <div class="flex-auto">所属角色</div>
        <div>{{ profile.roles.map((role) => role.name).join(',') }}</div>
      </li>
      <li class="border-border flex items-center gap-2 border-t py-3">
        <Icon icon="carbon:identification" />
        <div class="flex-auto">所属部门</div>
        <div>{{ profile.dept?.name }}</div>
      </li>
      <li class="border-border flex items-center gap-2 border-t py-3">
        <Icon icon="carbon:document-horizontal" />
        <div class="flex-auto">所属岗位</div>
        <div>{{ profile.posts.map((post) => post.name).join(',') }}</div>
      </li>
      <li class="border-border flex items-center gap-2 border-t py-3">
        <Icon icon="carbon:time" />
        <div class="flex-auto">创建时间</div>
        <div>{{ formatDateTime(profile.createTime) }}</div>
      </li>
      <li class="border-border flex items-center gap-2 border-t py-3">
        <Icon icon="carbon:login" />
        <div class="flex-auto">登录时间</div>
        <div>{{ formatDateTime(profile.loginDate) }}</div>
      </li>
    </ul>
  </div>
</template>
