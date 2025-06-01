<script lang="ts" setup>
import type { InfraJob } from '#/api'

import { useVbenModal } from '@vben/common-ui'

import { useVbenForm } from '#/adapter/form'
import { InfraJobApi } from '#/api'
import { $t } from '#/locales'

import { useMainFormSchema } from '../data'

const emit = defineEmits(['success'])
const message = useMessage()
const formData = ref<InfraJob.Job>()
const getTitle = computed(() => {
  return formData.value?.id ? $t('ui.actionTitle.edit', ['任务']) : $t('ui.actionTitle.create', ['任务'])
})

const [Form, formApi] = useVbenForm({
  commonConfig: {
    componentProps: {
      clearable: true,
      showWordLimit: true,
    },
    labelWidth: 100,
  },
  layout: 'horizontal',
  schema: useMainFormSchema(),
  showDefaultActions: false,
})

const [Modal, ModalApi] = useVbenModal({
  draggable: true,
  async onConfirm() {
    const { valid } = await formApi.validate()
    if (!valid) return
    ModalApi.lock()
    // 提交表单
    const data = (await formApi.getValues()) as InfraJob.Job
    try {
      await (formData.value?.id ? InfraJobApi.updateJob(data) : InfraJobApi.createJob(data))
      // 关闭并提示
      await ModalApi.close()
      emit('success')
      message.success($t('ui.actionMessage.operationSuccess'))
    } finally {
      ModalApi.unlock()
    }
  },
  async onOpenChange(isOpen: boolean) {
    if (!isOpen) {
      formData.value = undefined
      return
    }

    const data = ModalApi.getData<InfraJob.Job>()
    if (!data?.id) return

    ModalApi.lock()
    try {
      formData.value = await InfraJobApi.getJob(data.id as number)
      await formApi.setValues(formData.value)
    } finally {
      ModalApi.unlock()
    }
  },
})
</script>

<template>
  <Modal :title="getTitle">
    <Form class="mr-4" />
  </Modal>
</template>
