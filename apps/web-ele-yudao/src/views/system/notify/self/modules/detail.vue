<script lang="ts" setup>
import type { SystemNotifyMessage } from '#/api'

import { useVbenModal } from '@vben/common-ui'

import { DICT_TYPE, formatDateTime } from '#/utils'

const formData = ref<Partial<SystemNotifyMessage.NotifyMessage>>({})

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
  <Modal title="消息详情" class="w-1/2">
    <ElDescriptions border :column="1" size="small" label-width="100px">
      <ElDescriptionsItem label="编号">{{ formData?.id }}</ElDescriptionsItem>
      <ElDescriptionsItem label="发送人">
        {{ formData?.templateNickname }}
      </ElDescriptionsItem>
      <ElDescriptionsItem label="发送时间">
        {{ formatDateTime(formData?.createTime) }}
      </ElDescriptionsItem>
      <ElDescriptionsItem label="信息类型">
        <DictTag :type="DICT_TYPE.SYSTEM_NOTIFY_TEMPLATE_TYPE" :value="formData?.templateType" />
      </ElDescriptionsItem>
      <ElDescriptionsItem label="是否已读">
        <DictTag :type="DICT_TYPE.INFRA_BOOLEAN_STRING" :value="formData?.readStatus" />
      </ElDescriptionsItem>
      <ElDescriptionsItem label="阅读时间">
        {{ formatDateTime(formData?.readTime) }}
      </ElDescriptionsItem>
      <ElDescriptionsItem label="消息内容">
        {{ formData?.templateContent }}
      </ElDescriptionsItem>
    </ElDescriptions>
  </Modal>
</template>
