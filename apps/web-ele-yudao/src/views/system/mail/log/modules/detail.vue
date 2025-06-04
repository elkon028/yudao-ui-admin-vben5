<script lang="ts" setup>
import type { SystemMailLog } from '#/api'

import { useVbenModal } from '@vben/common-ui'

import { DICT_TYPE, formatDateTime } from '#/utils'

const formData = ref<SystemMailLog.MailLog>()

const [Modal, ModalApi] = useVbenModal({
  footer: false,
  onOpened() {
    try {
      ModalApi.lock()
      formData.value = ModalApi.getData<SystemMailLog.MailLog>()
    } finally {
      ModalApi.unlock()
    }
  },
})
</script>

<template>
  <Modal title="邮件日志详情" class="w-1/2">
    <div class="p-4">
      <ElDescriptions :column="2" border size="small" :label-style="{ width: '140px' }">
        <ElDescriptionsItem label="编号">{{ formData?.id }}</ElDescriptionsItem>
        <ElDescriptionsItem label="创建时间">
          {{ formatDateTime(formData?.createTime || '') }}
        </ElDescriptionsItem>
        <ElDescriptionsItem label="收件邮箱">
          {{ formData?.toMail }}
        </ElDescriptionsItem>
        <ElDescriptionsItem label="发送邮箱">
          {{ formData?.fromMail }}
        </ElDescriptionsItem>
        <ElDescriptionsItem label="用户编号">
          {{ formData?.userId }}
        </ElDescriptionsItem>
        <ElDescriptionsItem label="用户类型">
          {{ formData?.userType }}
        </ElDescriptionsItem>
        <ElDescriptionsItem label="模板编号">
          {{ formData?.templateId }}
        </ElDescriptionsItem>
        <ElDescriptionsItem label="模板编码">
          {{ formData?.templateCode }}
        </ElDescriptionsItem>
        <ElDescriptionsItem label="邮件标题" :span="2">
          {{ formData?.templateTitle }}
        </ElDescriptionsItem>
        <ElDescriptionsItem label="邮件内容" :span="2">
          <!-- eslint-disable-next-line vue/no-v-html -->
          <div v-html="formData?.templateContent"></div>
        </ElDescriptionsItem>
        <ElDescriptionsItem label="发送状态">
          <DictTag :type="DICT_TYPE.SYSTEM_MAIL_SEND_STATUS" :value="formData?.sendStatus" />
        </ElDescriptionsItem>
        <ElDescriptionsItem label="发送时间">
          {{ formatDateTime(formData?.sendTime || '') }}
        </ElDescriptionsItem>
        <ElDescriptionsItem label="发送消息编号">
          {{ formData?.sendMessageId }}
        </ElDescriptionsItem>
        <ElDescriptionsItem label="发送异常">
          {{ formData?.sendException }}
        </ElDescriptionsItem>
      </ElDescriptions>
    </div>
  </Modal>
</template>
