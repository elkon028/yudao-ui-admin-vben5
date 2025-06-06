<script lang="ts" setup>
import type { SystemNotice } from '#/api'

import { computed, ref } from 'vue'

import { useVbenModal } from '@vben/common-ui'

import { ElMessage } from 'element-plus'

import { useVbenForm } from '#/adapter/form'
import { SystemNoticeApi } from '#/api'
import { $t } from '#/locales'

import { useMainFormSchema } from '../data'

const emit = defineEmits(['success'])
const formData = ref<SystemNotice.Notice>()
const getTitle = computed(() => {
  return formData.value?.id ? $t('ui.actionTitle.edit', ['公告']) : $t('ui.actionTitle.create', ['公告'])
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
    const data = (await FormApi.getValues()) as SystemNotice.Notice
    try {
      await (formData.value?.id ? SystemNoticeApi.updateNotice(data) : SystemNoticeApi.createNotice(data))
      // 关闭并提示
      await ModalApi.close()
      emit('success')
      ElMessage.success($t('ui.actionMessage.operationSuccess'))
    } finally {
      ModalApi.unlock()
    }
  },
  onOpened: async () => {
    try {
      ModalApi.lock()
      formData.value = ModalApi.getData<SystemNotice.Notice>()
      if (formData.value.id) {
        formData.value = await SystemNoticeApi.getNotice(formData.value.id)
      }
      await FormApi.setValues(formData.value)
    } finally {
      ModalApi.unlock()
    }
  },
})
</script>

<template>
  <Modal :title="getTitle" class="w-1/2" content-class="overflow-x-hidden">
    <Form class="mr-4 size-full" />
  </Modal>
</template>
