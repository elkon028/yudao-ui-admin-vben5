<script lang="ts" setup>
import type { InfraFileConfig } from '#/api'

import { useVbenModal } from '@vben/common-ui'

import { useVbenForm } from '#/adapter/form'
import { InfraFileConfigApi } from '#/api'
import { $t } from '#/locales'

import { useMainFormSchema } from '../data'

const emit = defineEmits(['success'])
const message = useMessage()
const formValues = ref<InfraFileConfig.FileConfig>()
const getTitle = computed(() => {
  return formValues.value?.id ? $t('ui.actionTitle.edit', ['文件配置']) : $t('ui.actionTitle.create', ['文件配置'])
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
  draggable: true,
  async onConfirm() {
    const { valid } = await FormApi.validate()
    if (!valid) return
    ModalApi.lock()
    // 提交表单
    const data = (await FormApi.getValues()) as InfraFileConfig.FileConfig
    try {
      await (formValues.value?.id
        ? InfraFileConfigApi.updateFileConfig(data)
        : InfraFileConfigApi.createFileConfig(data))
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
      formValues.value = ModalApi.getData<InfraFileConfig.FileConfig>()
      if (formValues.value.id) {
        formValues.value = await InfraFileConfigApi.getFileConfig(formValues.value.id)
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
