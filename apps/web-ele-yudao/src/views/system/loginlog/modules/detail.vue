<script lang="ts" setup>
import type { SystemLoginLog } from '#/api'

import { ref } from 'vue'

import { useVbenModal } from '@vben/common-ui'

import { DICT_TYPE, formatDateTime } from '#/utils'

const formData = ref<SystemLoginLog.LoginLog>()

const [Modal, modalApi] = useVbenModal({
  footer: false,
  onOpened: async () => {
    try {
      modalApi.lock()
      formData.value = modalApi.getData<SystemLoginLog.LoginLog>()
    } finally {
      modalApi.unlock()
    }
  },
})
</script>

<template>
  <Modal title="登录日志详情" class="w-1/2">
    <ElDescriptions border :column="1" size="small" class="mr-4" :label-style="{ width: '110px' }">
      <ElDescriptionsItem label="日志编号">
        {{ formData?.id }}
      </ElDescriptionsItem>
      <ElDescriptionsItem label="操作类型">
        <DictTag :type="DICT_TYPE.SYSTEM_LOGIN_TYPE" :value="formData?.logType" />
      </ElDescriptionsItem>
      <ElDescriptionsItem label="用户名称">
        {{ formData?.username }}
      </ElDescriptionsItem>
      <ElDescriptionsItem label="登录地址">
        {{ formData?.userIp }}
      </ElDescriptionsItem>
      <ElDescriptionsItem label="浏览器">
        {{ formData?.userAgent }}
      </ElDescriptionsItem>
      <ElDescriptionsItem label="登录结果">
        <DictTag :type="DICT_TYPE.SYSTEM_LOGIN_RESULT" :value="formData?.result" />
      </ElDescriptionsItem>
      <ElDescriptionsItem label="登录日期">
        {{ formatDateTime(formData?.createTime || '') }}
      </ElDescriptionsItem>
    </ElDescriptions>
  </Modal>
</template>
