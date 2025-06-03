<script lang="ts" setup>
import type { SystemUser } from '#/api'

import { useVbenModal } from '@vben/common-ui'

import { useVbenForm } from '#/adapter/form'
import { SystemUserApi } from '#/api'
import { $t } from '#/locales'

import { useMainFormSchema } from '../data'

const emits = defineEmits(['success'])
const message = useMessage()
const formValues = ref<SystemUser.User>()
const getTitle = computed(() => {
  return formValues.value?.id ? $t('ui.actionTitle.edit', ['用户']) : $t('ui.actionTitle.create', ['用户'])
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
    const data = (await FormApi.getValues()) as SystemUser.User
    try {
      await (formValues.value?.id ? SystemUserApi.updateUser(data) : SystemUserApi.createUser(data))
      // 关闭并提示
      await ModalApi.close()
      emits('success')
      message.success($t('ui.actionMessage.operationSuccess'))
    } finally {
      ModalApi.unlock()
    }
  },
  onOpened: async () => {
    try {
      ModalApi.lock()
      formValues.value = ModalApi.getData<SystemUser.User>()
      if (formValues.value.id) {
        formValues.value = await SystemUserApi.getUser(formValues.value.id)
      }
      await FormApi.setValues(formValues.value)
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
