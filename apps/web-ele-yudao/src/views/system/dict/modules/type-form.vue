<script lang="ts" setup>
import type { SystemDictType } from '#/api'

import { useVbenModal } from '@vben/common-ui'

import { useVbenForm } from '#/adapter/form'
import { SystemDictTypeApi } from '#/api'
import { $t } from '#/locales'

import { useTypeFormSchema } from '../data'

const emits = defineEmits(['success'])
const message = useMessage()
const formValues = ref<SystemDictType.DictType>()
const getTitle = computed(() => {
  return formValues.value?.id ? $t('ui.actionTitle.edit', ['字典类型']) : $t('ui.actionTitle.create', ['字典类型'])
})

const [Form, FormApi] = useVbenForm({
  commonConfig: {
    componentProps: {
      clearable: true,
    },
    labelWidth: 80,
  },
  layout: 'horizontal',
  schema: useTypeFormSchema(),
  showDefaultActions: false,
})

const [Modal, ModalApi] = useVbenModal({
  draggable: true,
  async onConfirm() {
    const { valid } = await FormApi.validate()
    if (!valid) return
    ModalApi.lock()
    // 提交表单
    const data = (await FormApi.getValues()) as SystemDictType.DictType
    try {
      await (formValues.value?.id ? SystemDictTypeApi.updateDictType(data) : SystemDictTypeApi.createDictType(data))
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
      formValues.value = ModalApi.getData<SystemDictType.DictType>()
      if (formValues.value.id) {
        formValues.value = await SystemDictTypeApi.getDictType(formValues.value.id)
      }
      await FormApi.setValues(formValues.value!)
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
