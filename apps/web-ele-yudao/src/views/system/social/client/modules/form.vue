<script lang="ts" setup>
import type { SystemSocialClient } from '#/api'

import { computed, ref } from 'vue'

import { useVbenModal } from '@vben/common-ui'

import { useVbenForm } from '#/adapter/form'
import { SystemSocialClientApi } from '#/api'
import { $t } from '#/locales'

import { useMainFormSchema } from '../data'

const emit = defineEmits(['success'])
const message = useMessage()
const formData = ref<SystemSocialClient.SocialClient>()
const getTitle = computed(() => {
  return formData.value?.id ? $t('ui.actionTitle.edit', ['社交平台']) : $t('ui.actionTitle.create', ['社交平台'])
})

const [Form, formApi] = useVbenForm({
  commonConfig: {
    componentProps: {
      clearable: true,
    },
    formItemClass: 'col-span-2',
    labelWidth: 80,
  },
  layout: 'horizontal',
  schema: useMainFormSchema(),
  showDefaultActions: false,
})

const [Modal, modalApi] = useVbenModal({
  draggable: true,
  async onConfirm() {
    const { valid } = await formApi.validate()
    if (!valid) return
    modalApi.lock()
    // 提交表单
    const data = (await formApi.getValues()) as SystemSocialClient.SocialClient
    try {
      await (formData.value?.id
        ? SystemSocialClientApi.updateSocialClient(data)
        : SystemSocialClientApi.createSocialClient(data))
      // 关闭并提示
      await modalApi.close()
      emit('success')
      message.success($t('ui.actionMessage.operationSuccess'))
    } finally {
      modalApi.unlock()
    }
  },
  async onOpened() {
    // 加载数据
    const data = modalApi.getData<SystemSocialClient.SocialClient>()
    if (!data.id) return

    try {
      modalApi.lock()
      formData.value = await SystemSocialClientApi.getSocialClient(data.id)
      // 设置到 values
      await formApi.setValues(formData.value)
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
