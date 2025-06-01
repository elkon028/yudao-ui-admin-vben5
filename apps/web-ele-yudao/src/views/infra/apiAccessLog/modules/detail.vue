<script lang="ts" setup>
import type { InfraApiAccessLog } from '#/api'

import { useVbenModal } from '@vben/common-ui'

import { DICT_TYPE, formatDateTime } from '#/utils'

const formData = ref<InfraApiAccessLog.ApiAccessLog>()

const [Modal, ModalApi] = useVbenModal({
  draggable: true,
  showCancelButton: false,
  showConfirmButton: false,
  async onOpenChange(isOpen: boolean) {
    if (!isOpen) {
      formData.value = undefined
      return
    }
    // 加载数据
    const data = ModalApi.getData<InfraApiAccessLog.ApiAccessLog>()
    if (!data?.id) return
    ModalApi.lock()
    try {
      formData.value = data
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
        {{ formData?.id }}
      </ElDescriptionsItem>
      <ElDescriptionsItem label="链路追踪">
        {{ formData?.traceId }}
      </ElDescriptionsItem>
      <ElDescriptionsItem label="应用名">
        {{ formData?.applicationName }}
      </ElDescriptionsItem>
      <ElDescriptionsItem label="用户信息">
        {{ formData?.userId }}
        <DictTag :type="DICT_TYPE.USER_TYPE" :value="formData?.userType" />
      </ElDescriptionsItem>
      <ElDescriptionsItem label="用户IP">
        {{ formData?.userIp }}
      </ElDescriptionsItem>
      <ElDescriptionsItem label="用户UA">
        {{ formData?.userAgent }}
      </ElDescriptionsItem>
      <ElDescriptionsItem label="请求信息">
        {{ formData?.requestMethod }} {{ formData?.requestUrl }}
      </ElDescriptionsItem>
      <ElDescriptionsItem label="请求参数">
        {{ formData?.requestParams }}
      </ElDescriptionsItem>
      <ElDescriptionsItem label="请求结果">
        {{ formData?.responseBody }}
      </ElDescriptionsItem>
      <ElDescriptionsItem label="请求时间">
        {{ formatDateTime(formData?.beginTime || '') }} ~
        {{ formatDateTime(formData?.endTime || '') }}
      </ElDescriptionsItem>
      <ElDescriptionsItem label="请求耗时"> {{ formData?.duration }} ms </ElDescriptionsItem>
      <ElDescriptionsItem label="操作结果">
        <div v-if="formData?.resultCode === 0">正常</div>
        <div v-else-if="formData && formData?.resultCode > 0">
          失败 | {{ formData?.resultCode }} | {{ formData?.resultMsg }}
        </div>
      </ElDescriptionsItem>
      <ElDescriptionsItem label="操作模块">
        {{ formData?.operateModule }}
      </ElDescriptionsItem>
      <ElDescriptionsItem label="操作名">
        {{ formData?.operateName }}
      </ElDescriptionsItem>
      <ElDescriptionsItem label="操作类型">
        <DictTag :type="DICT_TYPE.INFRA_OPERATE_TYPE" :value="formData?.operateType" />
      </ElDescriptionsItem>
    </ElDescriptions>
  </Modal>
</template>
