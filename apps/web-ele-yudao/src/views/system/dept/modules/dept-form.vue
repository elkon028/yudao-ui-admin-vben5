<script lang="ts" setup>
import type { SystemDept } from '#/api'

import { useVbenModal } from '@vben/common-ui'

import { useVbenForm } from '#/adapter/form'
import { SystemDeptApi } from '#/api'
import { $t } from '#/locales'

import { useMainFormSchema } from '../data'

const emit = defineEmits(['success'])

const message = useMessage()
const formValues = ref<SystemDept.Dept>()
const getTitle = computed(() => {
  return formValues.value?.id ? $t('ui.actionTitle.edit', ['部门']) : $t('ui.actionTitle.create', ['部门'])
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
    const data = (await FormApi.getValues()) as SystemDept.Dept
    try {
      await (formValues.value?.id ? SystemDeptApi.updateDept(data) : SystemDeptApi.createDept(data))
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
      formValues.value = ModalApi.getData<SystemDept.Dept>()
      if (formValues.value.id) {
        formValues.value = await SystemDeptApi.getDept(formValues.value.id)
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
