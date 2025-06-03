<script lang="ts" setup>
import type { InfraJobLog } from '#/api'

import { useVbenModal } from '@vben/common-ui'

import { InfraJobLogApi } from '#/api'
import { DICT_TYPE, formatDateTime } from '#/utils'

const FormValues = ref<InfraJobLog.JobLog>()

const [Modal, ModalApi] = useVbenModal({
  footer: false,
  draggable: true,
  onOpened: async () => {
    try {
      ModalApi.lock()
      FormValues.value = ModalApi.getData<InfraJobLog.JobLog>()
      FormValues.value = await InfraJobLogApi.getJobLog(FormValues.value.id!)
    } finally {
      ModalApi.unlock()
    }
  },
})
</script>

<template>
  <Modal title="日志详情" class="w-1/2">
    <ElDescriptions :column="1" border size="small" class="mx-4" :label-width="140">
      <ElDescriptionsItem label="日志编号">
        {{ FormValues?.id }}
      </ElDescriptionsItem>
      <ElDescriptionsItem label="任务编号">
        {{ FormValues?.jobId }}
      </ElDescriptionsItem>
      <ElDescriptionsItem label="处理器的名字">
        {{ FormValues?.handlerName }}
      </ElDescriptionsItem>
      <ElDescriptionsItem label="处理器的参数">
        {{ FormValues?.handlerParam }}
      </ElDescriptionsItem>
      <ElDescriptionsItem label="第几次执行">
        {{ FormValues?.executeIndex }}
      </ElDescriptionsItem>
      <ElDescriptionsItem label="执行时间">
        {{ FormValues?.beginTime ? formatDateTime(FormValues.beginTime) : '' }} ~
        {{ FormValues?.endTime ? formatDateTime(FormValues.endTime) : '' }}
      </ElDescriptionsItem>
      <ElDescriptionsItem label="执行时长">
        {{ FormValues?.duration ? `${FormValues.duration} 毫秒` : '' }}
      </ElDescriptionsItem>
      <ElDescriptionsItem label="任务状态">
        <DictTag :type="DICT_TYPE.INFRA_JOB_LOG_STATUS" :value="FormValues?.status" />
      </ElDescriptionsItem>
      <ElDescriptionsItem label="执行结果">
        {{ FormValues?.result }}
      </ElDescriptionsItem>
    </ElDescriptions>
  </Modal>
</template>
