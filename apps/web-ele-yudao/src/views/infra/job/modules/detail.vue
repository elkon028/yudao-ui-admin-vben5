<script lang="ts" setup>
import type { InfraJob } from '#/api'

import { useVbenModal } from '@vben/common-ui'
import { formatDateTime } from '@vben/utils'

import { InfraJobApi } from '#/api'
import { DICT_TYPE } from '#/utils'

const formData = ref<InfraJob.Job>() // 任务详情
const nextTimes = ref<Date[]>([]) // 下一次执行时间

const [Modal, ModalApi] = useVbenModal({
  draggable: true,
  async onOpenChange(isOpen: boolean) {
    if (!isOpen) {
      formData.value = undefined
      return
    }
    // 加载数据
    const data = ModalApi.getData<{ id: number }>()
    if (!data?.id) return
    ModalApi.lock()
    try {
      formData.value = await InfraJobApi.getJob(data.id)
      nextTimes.value = await InfraJobApi.getJobNextTimes(data.id)
    } finally {
      ModalApi.unlock()
    }
  },
})
</script>

<template>
  <Modal title="日志详情" class="w-1/2" :show-cancel-button="false" :show-confirm-button="false">
    <ElDescriptions :column="1" border size="default" class="mx-4" :label-width="140">
      <ElDescriptionsItem label="任务编号">
        {{ formData?.id }}
      </ElDescriptionsItem>
      <ElDescriptionsItem label="任务名称">
        {{ formData?.name }}
      </ElDescriptionsItem>
      <ElDescriptionsItem label="任务状态">
        <DictTag :type="DICT_TYPE.INFRA_JOB_STATUS" :value="formData?.status" />
      </ElDescriptionsItem>
      <ElDescriptionsItem label="处理器名字">
        {{ formData?.handlerName }}
      </ElDescriptionsItem>
      <ElDescriptionsItem label="处理器参数">
        {{ formData?.handlerParam }}
      </ElDescriptionsItem>
      <ElDescriptionsItem label="Cron 表达式">
        {{ formData?.cronExpression }}
      </ElDescriptionsItem>
      <ElDescriptionsItem label="重试次数">
        {{ formData?.retryCount }}
      </ElDescriptionsItem>
      <ElDescriptionsItem label="重试间隔">
        {{ formData?.retryInterval ? `${formData.retryInterval} 毫秒` : '无间隔' }}
      </ElDescriptionsItem>
      <ElDescriptionsItem label="监控超时时间">
        {{ formData?.monitorTimeout && formData.monitorTimeout > 0 ? `${formData.monitorTimeout} 毫秒` : '未开启' }}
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
