<script lang="ts" setup>
import type { SystemSmsChannel } from '#/api'

import { useVbenModal } from '@vben/common-ui'

import { useVbenForm } from '#/adapter/form'
import { SystemSmsChannelApi } from '#/api'
import { $t } from '#/locales'

import { useMainFormSchema } from '../data'

const emit = defineEmits(['success'])

const message = useMessage()
const formData = ref<SystemSmsChannel.SmsChannel>()
const getTitle = computed(() => {
  return formData.value?.id ? $t('ui.actionTitle.edit', ['短信渠道']) : $t('ui.actionTitle.create', ['短信渠道'])
})

const [Form, FormApi] = useVbenForm({
  commonConfig: {
    componentProps: {
      clearable: true,
      showWordLimit: true,
    },
    labelWidth: 130,
  },
  layout: 'horizontal',
  schema: useMainFormSchema(),
  showDefaultActions: false,
})

const [Modal, ModalApi] = useVbenModal({
  async onConfirm() {
    const { valid } = await FormApi.validate()
    if (!valid) return
    ModalApi.lock()
    // 提交表单
    const data = (await FormApi.getValues()) as SystemSmsChannel.SmsChannel
    try {
      await (formData.value?.id
        ? SystemSmsChannelApi.updateSmsChannel(data)
        : SystemSmsChannelApi.createSmsChannel(data))
      // 关闭并提示
      await ModalApi.close()
      emit('success')
      message.success($t('ui.actionMessage.operationSuccess'))
    } finally {
      ModalApi.unlock()
    }
  },
  onOpened: async () => {
    try {
      ModalApi.lock()
      formData.value = ModalApi.getData<SystemSmsChannel.SmsChannel>()
      if (formData.value.id) {
        formData.value = await SystemSmsChannelApi.getSmsChannel(formData.value.id)
      }
      await FormApi.setValues(formData.value)
    } finally {
      ModalApi.unlock()
    }
  },
})
</script>

<template>
  <Modal :title="getTitle" class="w-1/2">
    <Form class="mr-4" />
  </Modal>
</template>
