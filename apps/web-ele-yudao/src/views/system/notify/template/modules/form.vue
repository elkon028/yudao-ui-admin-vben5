<script lang="ts" setup>
import type { SystemNotifyTemplate } from '#/api'

import { useVbenModal } from '@vben/common-ui'

import { useVbenForm } from '#/adapter/form'
import { SystemNotifyTemplateApi } from '#/api'
import { $t } from '#/locales'

import { useMainFormSchema } from '../data'

const emit = defineEmits(['success'])

const message = useMessage()

const formData = ref<SystemNotifyTemplate.NotifyTemplate>()
const getTitle = computed(() => {
  return formData.value?.id ? $t('ui.actionTitle.edit', ['站内信模板']) : $t('ui.actionTitle.create', ['站内信模板'])
})

const [Form, FormApi] = useVbenForm({
  commonConfig: {
    componentProps: {
      clearable: true,
      showWordLimit: true,
    },
    labelWidth: 80,
  },
  layout: 'horizontal',
  schema: useMainFormSchema(),
  showDefaultActions: false,
})

const [Modal, modalApi] = useVbenModal({
  async onConfirm() {
    const { valid } = await FormApi.validate()
    if (!valid) return
    modalApi.lock()
    // 提交表单
    const data = (await FormApi.getValues()) as SystemNotifyTemplate.NotifyTemplate
    try {
      await (formData.value?.id
        ? SystemNotifyTemplateApi.updateNotifyTemplate(data)
        : SystemNotifyTemplateApi.createNotifyTemplate(data))
      // 关闭并提示
      await modalApi.close()
      emit('success')
      message.success($t('ui.actionMessage.operationSuccess'))
    } finally {
      modalApi.unlock()
    }
  },
  onOpened: async () => {
    try {
      modalApi.lock()
      formData.value = modalApi.getData<SystemNotifyTemplate.NotifyTemplate>()
      if (formData.value.id) {
        formData.value = await SystemNotifyTemplateApi.getNotifyTemplate(formData.value.id)
      }
      await FormApi.setValues(formData.value)
    } finally {
      modalApi.unlock()
    }
  },
})
</script>

<template>
  <Modal :title="getTitle">
    <Form class="mr-4" />
  </Modal>
</template>
