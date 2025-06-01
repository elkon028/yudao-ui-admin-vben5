<script lang="ts" setup>
import { useVbenModal } from '@vben/common-ui'

import { useVbenForm } from '#/adapter/form'
import { $t } from '#/locales'

import { useMainFormSchema } from '../data'

const emit = defineEmits(['success'])
const message = useMessage()

const { httpRequest } = useUpload()

const [Form, FormApi] = useVbenForm({
  commonConfig: {
    hideLabel: true,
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
    const { file } = await FormApi.getValues()
    try {
      await httpRequest(file[0].raw)
      // 关闭并提示
      await ModalApi.close()
      emit('success')
      message.success($t('ui.actionMessage.operationSuccess'))
    } finally {
      ModalApi.unlock()
    }
  },
})
</script>

<template>
  <Modal title="上传图片">
    <Form />
  </Modal>
</template>
