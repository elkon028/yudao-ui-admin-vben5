<script lang="ts" setup>
import type { InfraDataSourceConfig } from '#/api'

import { useVbenModal } from '@vben/common-ui'

import { useVbenForm } from '#/adapter/form'
import { InfraDataSourceConfigApi } from '#/api'
import { $t } from '#/locales'

import { useMainFormSchema } from '../data'

const emit = defineEmits(['success'])
const message = useMessage()
const formValues = ref<InfraDataSourceConfig.DataSourceConfig>()
const getTitle = computed(() => {
  return formValues.value?.id ? $t('ui.actionTitle.edit', ['参数']) : $t('ui.actionTitle.create', ['参数'])
})

const [Form, FormApi] = useVbenForm({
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
    const { valid } = await FormApi.validate()
    if (!valid) return
    ModalApi.lock()
    // 提交表单
    const data = (await FormApi.getValues()) as InfraDataSourceConfig.DataSourceConfig
    try {
      await (formValues.value?.id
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
  onOpened: async () => {
    try {
      ModalApi.lock()
      formValues.value = ModalApi.getData<InfraDataSourceConfig.DataSourceConfig>()
      if (formValues.value.id) {
        formValues.value = await InfraDataSourceConfigApi.getDataSourceConfig(formValues.value.id)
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
