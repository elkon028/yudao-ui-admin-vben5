<script lang="ts" setup>
import type { SystemDictType } from '#/api'

import { computed, ref } from 'vue'

import { useVbenModal } from '@vben/common-ui'

import { useVbenForm } from '#/adapter/form'
import { SystemDictTypeApi } from '#/api'
import { $t } from '#/locales'

import { useTypeFormSchema } from '../data'

const emits = defineEmits(['success'])
const message = useMessage()
const formData = ref<SystemDictType.DictType>()
const getTitle = computed(() => {
  return formData.value?.id ? $t('ui.actionTitle.edit', ['字典类型']) : $t('ui.actionTitle.create', ['字典类型'])
})

const [Form, formApi] = useVbenForm({
  commonConfig: {
    componentProps: {
      clearable: true,
    },
    formItemClass: 'col-span-2',
    labelWidth: 80,
  },
  layout: 'horizontal',
  schema: useTypeFormSchema(),
  showDefaultActions: false,
})

const [Modal, modalApi] = useVbenModal({
  draggable: true,
  async onConfirm() {
    const { valid } = await formApi.validate()
    if (!valid) return
    modalApi.lock()
    // 提交表单
    const data = (await formApi.getValues()) as SystemDictType.DictType
    try {
      await (formData.value?.id ? SystemDictTypeApi.updateDictType(data) : SystemDictTypeApi.createDictType(data))
      // 关闭并提示
      await modalApi.close()
      emits('success')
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
    const data = modalApi.getData<SystemDictType.DictType>()
    if (!data || !data.id) {
      return
    }
    modalApi.lock()
    try {
      formData.value = await SystemDictTypeApi.getDictType(data.id as number)
      // 设置到 values
      if (formData.value) {
        await formApi.setValues(formData.value)
      }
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
