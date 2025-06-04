<script lang="ts" setup>
import type { SystemPost } from '#/api'

import { useVbenModal } from '@vben/common-ui'

import { ElMessage } from 'element-plus'

import { useVbenForm } from '#/adapter/form'
import { SystemPostApi } from '#/api'
import { $t } from '#/locales'

import { useMainFormSchema } from '../data'

const emit = defineEmits(['success'])
const formData = ref<SystemPost.Post>()
const getTitle = computed(() => {
  return formData.value?.id ? $t('ui.actionTitle.edit', ['岗位']) : $t('ui.actionTitle.create', ['岗位'])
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
    if (!valid) {
      return
    }
    ModalApi.lock()
    // 提交表单
    const data = (await FormApi.getValues()) as SystemPost.Post
    try {
      await (formData.value?.id ? SystemPostApi.updatePost(data) : SystemPostApi.createPost(data))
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
      formData.value = ModalApi.getData<SystemPost.Post>()
      if (formData.value.id) {
        formData.value = await SystemPostApi.getPost(formData.value.id)
      }
      await FormApi.setValues(formData.value)
    } finally {
      ModalApi.unlock()
    }
  },
})
</script>

<template>
  <Modal class="w-[600px]" :title="getTitle">
    <Form class="mr-4" />
  </Modal>
</template>
