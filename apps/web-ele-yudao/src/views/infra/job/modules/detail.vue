<script lang="ts" setup>
import type { InfraJob } from '#/api'

import { useVbenModal } from '@vben/common-ui'

import { InfraJobApi } from '#/api'
import { DICT_TYPE, formatDateTime } from '#/utils'

const formValues = ref<InfraJob.Job>() // 任务详情
const nextTimes = ref<Date[]>([]) // 下一次执行时间

const [Modal, ModalApi] = useVbenModal({
  footer: false,
  draggable: true,
  onOpened: async () => {
    try {
      ModalApi.lock()
      formValues.value = ModalApi.getData<InfraJob.Job>()
      formValues.value = await InfraJobApi.getJob(formValues.value.id!)
      nextTimes.value = await InfraJobApi.getJobNextTimes(formValues.value.id!)
    } finally {
      ModalApi.unlock()
    }
  },
})
</script>

<template>
  <Modal title="日志详情" class="w-1/2">
    <ElDescriptions :column="1" border size="small" class="mx-4" :label-width="140">
      <ElDescriptionsItem label="任务编号">
        {{ formValues?.id }}
      </ElDescriptionsItem>
      <ElDescriptionsItem label="任务名称">
        {{ formValues?.name }}
      </ElDescriptionsItem>
      <ElDescriptionsItem label="任务状态">
        <DictTag :type="DICT_TYPE.INFRA_JOB_STATUS" :value="formValues?.status" />
      </ElDescriptionsItem>
      <ElDescriptionsItem label="处理器名字">
        {{ formValues?.handlerName }}
      </ElDescriptionsItem>
      <ElDescriptionsItem label="处理器参数">
        {{ formValues?.handlerParam }}
      </ElDescriptionsItem>
      <ElDescriptionsItem label="Cron 表达式">
        {{ formValues?.cronExpression }}
      </ElDescriptionsItem>
      <ElDescriptionsItem label="重试次数">
        {{ formValues?.retryCount }}
      </ElDescriptionsItem>
      <ElDescriptionsItem label="重试间隔">
        {{ formValues?.retryInterval ? `${formValues.retryInterval} 毫秒` : '无间隔' }}
      </ElDescriptionsItem>
      <ElDescriptionsItem label="监控超时时间">
        {{
          formValues?.monitorTimeout && formValues.monitorTimeout > 0 ? `${formValues.monitorTimeout} 毫秒` : '未开启'
        }}
      </ElDescriptionsItem>
      <ElDescriptionsItem label="后续执行时间">
        <el-scrollbar class="!h-[180px]">
          <ElTimeline class="px-4">
            <ElTimelineItem v-for="(nextTime, index) in nextTimes" :key="index" type="primary">
              第 {{ index + 1 }} 次：{{ formatDateTime(nextTime) }}
            </ElTimelineItem>
          </ElTimeline>
        </el-scrollbar>
      </ElDescriptionsItem>
    </ElDescriptions>
  </Modal>
</template>
