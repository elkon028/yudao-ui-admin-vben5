<script lang="ts" setup>
import type { SystemSocialUser } from '#/api'

import { useVbenModal } from '@vben/common-ui'

import { SystemSocialUserApi } from '#/api'
import { $t } from '#/locales'
import { DICT_TYPE } from '#/utils'

const formData = ref<SystemSocialUser.SocialUser>()

const [Modal, modalApi] = useVbenModal({
  title: $t('ui.actionTitle.detail'),
  draggable: true,
  async onOpened() {
    // 加载数据
    const data = modalApi.getData()
    if (!data?.id) return

    try {
      modalApi.lock()
      formData.value = await SystemSocialUserApi.getSocialUser(data.id)
      formData.value.rawTokenInfo = JSON.stringify(JSON.parse(formData.value.rawTokenInfo), null, 2)
      formData.value.rawUserInfo = JSON.stringify(JSON.parse(formData.value.rawUserInfo), null, 2)
    } finally {
      modalApi.unlock()
    }
  },
})
</script>

<template>
  <Modal title="社交用户详情" class="h-[95%] w-[1200px]" :show-cancel-button="false" :show-confirm-button="false">
    <template v-if="formData">
      <ElDescriptions :column="2" size="small" border class="w-full pr-4" :label-width="185">
        <ElDescriptionsItem
          label="社交平台"
          label-align="right"
          label-class-name="whitespace-nowrap"
          class-name="break-all">
          <DictTag :type="DICT_TYPE.SYSTEM_SOCIAL_TYPE" :value="formData.type" />
        </ElDescriptionsItem>
        <ElDescriptionsItem
          label="用户头像/昵称"
          label-align="right"
          label-class-name="whitespace-nowrap"
          class-name="break-all flex items-center gap-4">
          <ElAvatar circle class="!size-[32px]" :src="formData.avatar" />
          <span>{{ formData.nickname }}</span>
        </ElDescriptionsItem>
        <ElDescriptionsItem
          label="社交 openid"
          label-align="right"
          label-class-name="whitespace-nowrap"
          class-name="break-all">
          {{ formData.openid }}
        </ElDescriptionsItem>
        <ElDescriptionsItem
          label="社交 token"
          label-align="right"
          label-class-name="whitespace-nowrap"
          class-name="break-all">
          {{ formData.token }}
        </ElDescriptionsItem>
        <ElDescriptionsItem
          label="最后一次的认证 code"
          label-align="right"
          label-class-name="whitespace-nowrap"
          class-name="break-all">
          {{ formData.code }}
        </ElDescriptionsItem>
        <ElDescriptionsItem
          label="最后一次的认证 state"
          label-align="right"
          label-class-name="whitespace-nowrap"
          class-name="break-all">
          {{ formData.state }}
        </ElDescriptionsItem>
        <ElDescriptionsItem label-class-name="whitespace-nowrap" />
      </ElDescriptions>
      <el-tabs class="w-full">
        <el-tab-pane label="原始 User 数据">
          <Codemirror v-model="formData.rawUserInfo" lang="json" width="100%" height="380" disabled />
        </el-tab-pane>
        <el-tab-pane label="原始 Token 数据">
          <Codemirror v-model="formData.rawTokenInfo" lang="json" width="100%" height="380" disabled />
        </el-tab-pane>
      </el-tabs>
    </template>
  </Modal>
</template>
