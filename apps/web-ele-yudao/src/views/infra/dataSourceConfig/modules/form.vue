<script lang="ts" setup>
import type { InfraDataSourceConfig } from '#/api'

import { computed, ref } from 'vue'

import { useVbenModal } from '@vben/common-ui'

import { useVbenForm } from '#/adapter/form'
import { InfraDataSourceConfigApi } from '#/api'
import { $t } from '#/locales'

import { useMainFormSchema } from '../data'

const emit = defineEmits(['success'])
const message = useMessage()
const formData = ref<InfraDataSourceConfig.DataSourceConfig>()
const getTitle = computed(() => {
  return formData.value?.id ? $t('ui.actionTitle.edit', ['参数']) : $t('ui.actionTitle.create', ['参数'])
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

const [Modal, ModalApi] = useVbenModal({
  async onConfirm() {
    const { valid } = await formApi.validate()
    if (!valid) return
    ModalApi.lock()
    // 提交表单
    const data = (await formApi.getValues()) as InfraDataSourceConfig.DataSourceConfig
    try {
      await (formData.value?.id
        ? InfraDataSourceConfigApi.updateDataSourceConfig(data)
        : InfraDataSourceConfigApi.createDataSourceConfig(data))
      // 关闭并提示
      await ModalApi.close()
      emit('success')
      message.success($t('ui.actionMessage.operationSuccess'))
    } finally {
      ModalApi.unlock()
    }
  },
  async onOpenChange(isOpen: boolean) {
    if (!isOpen) {
      formData.value = undefined
      return
    }

    const data = ModalApi.getData<InfraDataSourceConfig.DataSourceConfig>()
    if (!data?.id) return

    ModalApi.lock()
    try {
      formData.value = await InfraDataSourceConfigApi.getDataSourceConfig(data.id as number)
      await formApi.setValues(formData.value)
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
