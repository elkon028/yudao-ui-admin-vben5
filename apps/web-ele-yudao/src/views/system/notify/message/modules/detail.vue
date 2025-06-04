<script lang="ts" setup>
import type { SystemNotifyMessage } from '#/api'

import { useVbenModal } from '@vben/common-ui'

import { DICT_TYPE, formatDateTime } from '#/utils'

const formData = ref<SystemNotifyMessage.NotifyMessage>()

const [Modal, ModalApi] = useVbenModal({
  footer: false,
  onOpened: async () => {
    try {
      ModalApi.lock()
      formData.value = ModalApi.getData<SystemNotifyMessage.NotifyMessage>()
    } finally {
      ModalApi.unlock()
    }
  },
})
</script>

<template>
  <Modal title="站内信详情" class="w-1/2">
    <ElDescriptions border :column="1" size="small" class="mr-4">
      <ElDescriptionsItem label="编号">{{ formData?.id }}</ElDescriptionsItem>
      <ElDescriptionsItem label="用户类型">
        <DictTag :type="DICT_TYPE.USER_TYPE" :value="formData?.userType" />
      </ElDescriptionsItem>
      <ElDescriptionsItem label="用户编号">
        {{ formData?.userId }}
      </ElDescriptionsItem>
      <ElDescriptionsItem label="模版编号">
        {{ formData?.templateId }}
      </ElDescriptionsItem>
      <ElDescriptionsItem label="模板编码">
        {{ formData?.templateCode }}
      </ElDescriptionsItem>
      <ElDescriptionsItem label="发送人名称">
        {{ formData?.templateNickname }}
      </ElDescriptionsItem>
      <ElDescriptionsItem label="模版内容">
        {{ formData?.templateContent }}
      </ElDescriptionsItem>
      <ElDescriptionsItem label="模版参数">
        {{ formData?.templateParams }}
      </ElDescriptionsItem>
      <ElDescriptionsItem label="模版类型">
        <DictTag :type="DICT_TYPE.SYSTEM_NOTIFY_TEMPLATE_TYPE" :value="formData?.templateType" />
      </ElDescriptionsItem>
      <ElDescriptionsItem label="是否已读">
        <DictTag :type="DICT_TYPE.INFRA_BOOLEAN_STRING" :value="formData?.readStatus" />
      </ElDescriptionsItem>
      <ElDescriptionsItem label="阅读时间">
        {{ formatDateTime(formData?.readTime || '') }}
      </ElDescriptionsItem>
      <ElDescriptionsItem label="创建时间">
        {{ formatDateTime(formData?.createTime || '') }}
      </ElDescriptionsItem>
    </ElDescriptions>
  </Modal>
</template>
