<script lang="ts" setup>
import type { InfraApiAccessLog } from '#/api'

import { useVbenModal } from '@vben/common-ui'

import { DICT_TYPE, formatDateTime } from '#/utils'

const formValues = ref<InfraApiAccessLog.ApiAccessLog>()

const [Modal, ModalApi] = useVbenModal({
  footer: false,
  draggable: true,
  onOpened: () => {
    try {
      ModalApi.lock()
      formValues.value = ModalApi.getData<InfraApiAccessLog.ApiAccessLog>()
    } finally {
      ModalApi.unlock()
    }
  },
})
</script>

<template>
  <Modal title="API访问日志详情" class="w-1/2">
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
      <ElDescriptionsItem label="用户信息">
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
      <ElDescriptionsItem label="请求结果">
        {{ formValues?.responseBody }}
      </ElDescriptionsItem>
      <ElDescriptionsItem label="请求时间">
        {{ formatDateTime(formValues?.beginTime || '') }} ~
        {{ formatDateTime(formValues?.endTime || '') }}
      </ElDescriptionsItem>
      <ElDescriptionsItem label="请求耗时"> {{ formValues?.duration }} ms </ElDescriptionsItem>
      <ElDescriptionsItem label="操作结果">
        <div v-if="formValues?.resultCode === 0">正常</div>
        <div v-else-if="formValues && formValues?.resultCode > 0">
          失败 | {{ formValues?.resultCode }} | {{ formValues?.resultMsg }}
        </div>
      </ElDescriptionsItem>
      <ElDescriptionsItem label="操作模块">
        {{ formValues?.operateModule }}
      </ElDescriptionsItem>
      <ElDescriptionsItem label="操作名">
        {{ formValues?.operateName }}
      </ElDescriptionsItem>
      <ElDescriptionsItem label="操作类型">
        <DictTag :type="DICT_TYPE.INFRA_OPERATE_TYPE" :value="formValues?.operateType" />
      </ElDescriptionsItem>
    </ElDescriptions>
  </Modal>
</template>
