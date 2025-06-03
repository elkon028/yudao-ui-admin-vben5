<script lang="ts" setup>
import type { SystemSocialClient } from '#/api'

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

const [Form, FormApi] = useVbenForm({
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

const [Modal, ModalApi] = useVbenModal({
  draggable: true,
  async onConfirm() {
    const { valid } = await FormApi.validate()
    if (!valid) return
    ModalApi.lock()
    // 提交表单
    const data = (await FormApi.getValues()) as SystemSocialClient.SocialClient
    try {
      await (formData.value?.id
        ? SystemSocialClientApi.updateSocialClient(data)
        : SystemSocialClientApi.createSocialClient(data))
      // 关闭并提示
      await ModalApi.close()
      emit('success')
      message.success($t('ui.actionMessage.operationSuccess'))
    } finally {
      ModalApi.unlock()
    }
  },
  async onOpened() {
    // 加载数据
    const data = ModalApi.getData<SystemSocialClient.SocialClient>()
    if (!data.id) return

    try {
      ModalApi.lock()
      formData.value = await SystemSocialClientApi.getSocialClient(data.id)
      // 设置到 values
      await FormApi.setValues(formData.value)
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
