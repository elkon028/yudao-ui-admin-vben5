<script lang="ts" setup>
import type { SystemUser } from '#/api'

import { useVbenModal } from '@vben/common-ui'

import { useVbenForm } from '#/adapter/form'
import { SystemUserApi } from '#/api'
import { $t } from '#/locales'

import { useResetPasswordFormSchema } from '../data'

const emits = defineEmits(['success'])

const message = useMessage()

const [Form, FormApi] = useVbenForm({
  commonConfig: {
    componentProps: {
      clearable: true,
    },
    labelWidth: 80,
  },
  layout: 'horizontal',
  schema: useResetPasswordFormSchema(),
  showDefaultActions: false,
})

const [Modal, ModalApi] = useVbenModal({
  title: '重置密码',
  draggable: true,
  async onConfirm() {
    const { valid } = await FormApi.validate()
    if (!valid) return
    ModalApi.lock()
    // 提交表单
    const formValues = await FormApi.getValues()
    try {
      await SystemUserApi.resetUserPassword(formValues.id, formValues.newPassword)
      // 关闭并提示
      await ModalApi.close()
      emits('success')
      message.success($t('ui.actionMessage.operationSuccess'))
    } finally {
      ModalApi.unlock()
    }
  },
  onOpened: async () => {
    const data = ModalApi.getData<SystemUser.User>()
    await FormApi.setValues(data)
  },
})
</script>

<template>
  <Modal>
    <Form class="mr-4" />
  </Modal>
</template>
