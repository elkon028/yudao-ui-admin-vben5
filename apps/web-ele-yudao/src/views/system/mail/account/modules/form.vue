<script lang="ts" setup>
import type { SystemMailAccount } from '#/api'

import { useVbenModal } from '@vben/common-ui'

import { useVbenForm } from '#/adapter/form'
import { SystemMailAccountApi } from '#/api'
import { $t } from '#/locales'

import { useMainFormSchema } from '../data'

const emit = defineEmits(['success'])
const message = useMessage()
const formData = ref<SystemMailAccount.MailAccount>()
const getTitle = computed(() => {
  return formData.value?.id ? $t('ui.actionTitle.edit', ['邮箱账号']) : $t('ui.actionTitle.create', ['邮箱账号'])
})

const [Form, FormApi] = useVbenForm({
  commonConfig: {
    componentProps: {
      clearable: true,
      showWordLimit: true,
    },
    labelWidth: 150,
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
    const data = (await FormApi.getValues()) as SystemMailAccount.MailAccount
    try {
      await (formData.value?.id
        ? SystemMailAccountApi.updateMailAccount(data)
        : SystemMailAccountApi.createMailAccount(data))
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
      formData.value = ModalApi.getData<SystemMailAccount.MailAccount>()
      if (formData.value.id) {
        formData.value = await SystemMailAccountApi.getMailAccount(formData.value.id)
      }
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
