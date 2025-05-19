<script lang="ts" setup>
import { computed, ref } from 'vue'

import { useVbenModal } from '@vben/common-ui'

import { useVbenForm } from '#/adapter/form'
import { SystemUserApi } from '#/api'
import { $t } from '#/locales'

import { useFormSchema } from '../data'

const emits = defineEmits(['success'])
const message = useMessage()
const formData = ref<SystemUserApi.SystemUserApi.User>()
const getTitle = computed(() => {
  return formData.value?.id ? $t('ui.actionTitle.edit', ['用户']) : $t('ui.actionTitle.create', ['用户'])
})

const [Form, formApi] = useVbenForm({
  commonConfig: {
    componentProps: {
      class: 'w-full',
      clearable: true,
    },
    formItemClass: 'col-span-2',
    labelWidth: 80,
  },
  layout: 'horizontal',
  schema: useFormSchema(),
  showDefaultActions: false,
})

const [Modal, modalApi] = useVbenModal({
  draggable: true,
  async onConfirm() {
    const { valid } = await formApi.validate()
    if (!valid) return
    modalApi.lock()
    // 提交表单
    const data = (await formApi.getValues()) as SystemUserApi.SystemUserApi.User
    try {
      await (formData.value?.id ? SystemUserApi.updateUser(data) : SystemUserApi.createUser(data))
      // 关闭并提示
      await modalApi.close()
      emits('success')
      message.success($t('ui.actionMessage.operationSuccess'))
    } finally {
      modalApi.unlock()
    }
  },
  async onOpenChange(isOpen: boolean) {
    formData.value = undefined

    if (isOpen) {
      // 加载数据
      const data = modalApi.getData<SystemUserApi.SystemUserApi.User>()
      if (!data?.id) return
      modalApi.lock()
      try {
        formData.value = await SystemUserApi.getUser(data.id)
        // 设置到 values
        await formApi.setValues(formData.value)
      } finally {
        modalApi.unlock()
      }
    }
  },
})
</script>

<template>
  <Modal :title="getTitle">
    <Form class="mr-4" />
  </Modal>
</template>
