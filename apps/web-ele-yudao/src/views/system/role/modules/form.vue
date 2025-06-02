<script lang="ts" setup>
import type { SystemRole } from '#/api'

import { useVbenModal } from '@vben/common-ui'

import { useVbenForm } from '#/adapter/form'
import { SystemRoleApi } from '#/api'
import { $t } from '#/locales'

import { useMainFormSchema } from '../data'

const emit = defineEmits(['success'])
const message = useMessage()
const formData = ref<SystemRole.Role>()
const getTitle = computed(() => {
  return formData.value?.id ? $t('ui.actionTitle.edit', ['角色']) : $t('ui.actionTitle.create', ['角色'])
})

const [Form, formApi] = useVbenForm({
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
  draggable: true,
  async onConfirm() {
    const { valid } = await formApi.validate()
    if (!valid) {
      return
    }
    modalApi.lock()
    // 提交表单
    const data = (await formApi.getValues()) as SystemRole.Role
    try {
      await (formData.value?.id ? SystemRoleApi.updateRole(data) : SystemRoleApi.createRole(data))
      // 关闭并提示
      await modalApi.close()
      emit('success')
      message.success($t('ui.actionMessage.operationSuccess'))
    } finally {
      modalApi.unlock()
    }
  },
  async onOpenChange(isOpen: boolean) {
    if (!isOpen) {
      formData.value = undefined
      return
    }
    // 加载数据
    const data = modalApi.getData<SystemRole.Role>()
    if (!data || !data.id) {
      return
    }
    modalApi.lock()
    try {
      formData.value = await SystemRoleApi.getRole(data.id as number)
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
