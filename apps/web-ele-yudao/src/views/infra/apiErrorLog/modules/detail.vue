<script lang="ts" setup>
import type { InfraApiErrorLog } from '#/api'

import { useVbenModal } from '@vben/common-ui'

import { DICT_TYPE, formatDateTime } from '#/utils'

const formValues = ref<InfraApiErrorLog.ApiErrorLog>()

const [Modal, ModalApi] = useVbenModal({
  footer: false,
  draggable: true,
  onOpened: () => {
    try {
      ModalApi.lock()
      formValues.value = ModalApi.getData<InfraApiErrorLog.ApiErrorLog>()
    } finally {
      ModalApi.unlock()
    }
  },
})
</script>

<template>
  <Modal title="API错误日志详情" class="w-1/2">
    <ElDescriptions border :column="1" size="small" label-width="110px">
      <ElDescriptionsItem label="日志编号">
        {{ formValues?.id }}
      </ElDescriptionsItem>
      <ElDescriptionsItem label="链路追踪">
        {{ formValues?.traceId }}
      </ElDescriptionsItem>
      <ElDescriptionsItem label="应用名">
        {{ formValues?.applicationName }}
      </ElDescriptionsItem>
      <ElDescriptionsItem label="用户编号">
        {{ formValues?.userId }}
        <DictTag :type="DICT_TYPE.USER_TYPE" :value="formValues?.userType" />
      </ElDescriptionsItem>
      <ElDescriptionsItem label="用户IP">
        {{ formValues?.userIp }}
      </ElDescriptionsItem>
      <ElDescriptionsItem label="用户UA">
        {{ formValues?.userAgent }}
      </ElDescriptionsItem>
      <ElDescriptionsItem label="请求信息">
        {{ formValues?.requestMethod }} {{ formValues?.requestUrl }}
      </ElDescriptionsItem>
      <ElDescriptionsItem label="请求参数">
        {{ formValues?.requestParams }}
      </ElDescriptionsItem>
      <ElDescriptionsItem label="异常时间">
        {{ formatDateTime(formValues?.exceptionTime || '') }}
      </ElDescriptionsItem>
      <ElDescriptionsItem label="异常名">
        {{ formValues?.exceptionName }}
      </ElDescriptionsItem>
      <ElDescriptionsItem v-if="formValues?.exceptionStackTrace" label="异常堆栈">
        <ElInput type="textarea" :model-value="formValues?.exceptionStackTrace" :autosize="{ maxRows: 20 }" readonly />
      </ElDescriptionsItem>
      <ElDescriptionsItem label="处理状态">
        <DictTag :type="DICT_TYPE.INFRA_API_ERROR_LOG_PROCESS_STATUS" :value="formValues?.processStatus" />
      </ElDescriptionsItem>
      <ElDescriptionsItem v-if="formValues?.processUserId" label="处理人">
        {{ formValues?.processUserId }}
      </ElDescriptionsItem>
      <ElDescriptionsItem v-if="formValues?.processTime" label="处理时间">
        {{ formatDateTime(formValues?.processTime || '') }}
      </ElDescriptionsItem>
    </ElDescriptions>
  </Modal>
</template>
