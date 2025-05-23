<script lang="ts" setup>
import type { SystemUser } from '#/api'

import { useVbenModal } from '@vben/common-ui'

import { useVbenForm } from '#/adapter/form'
import { SystemUserApi } from '#/api'
import { $t } from '#/locales'

import { useResetPasswordFormSchema } from '../data'

const emits = defineEmits(['success'])

const message = useMessage()

const [Form, formApi] = useVbenForm({
  commonConfig: {
    componentProps: {
      clearable: true,
    },
    formItemClass: 'col-span-2',
    labelWidth: 80,
  },
  layout: 'horizontal',
  schema: useResetPasswordFormSchema(),
  showDefaultActions: false,
})

const [Modal, modalApi] = useVbenModal({
  title: '重置密码',
  draggable: true,
  async onConfirm() {
    const { valid } = await formApi.validate()
    if (!valid) return
    modalApi.lock()
    // 提交表单
    const formValues = await formApi.getValues()
    try {
      await SystemUserApi.resetUserPassword(formValues.id, formValues.newPassword)
      // 关闭并提示
      await modalApi.close()
      emits('success')
      message.success($t('ui.actionMessage.operationSuccess'))
    } finally {
      modalApi.unlock()
    }
  },
  async onOpenChange(isOpen: boolean) {
    if (!isOpen) return
    // 加载数据
    const data = modalApi.getData<SystemUser.User>()
    if (!data?.id) return
    // 设置到 values
    await formApi.setValues(data)
  },
})
</script>

<template>
  <Modal>
    <Form class="mr-4" />
  </Modal>
</template>
