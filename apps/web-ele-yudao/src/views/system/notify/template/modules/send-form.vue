<script lang="ts" setup>
import type { SystemNotifyTemplate } from '#/api'

import { useVbenModal } from '@vben/common-ui'

import { useVbenForm } from '#/adapter/form'
import { SystemNotifyTemplateApi } from '#/api'
import { $t } from '#/locales'

import { useSendNotifyFormSchema } from '../data'

const emit = defineEmits(['success'])

const message = useMessage()

const formData = ref<SystemNotifyTemplate.NotifyTemplate>()

const [Form, FormApi] = useVbenForm({
  commonConfig: {
    componentProps: {
      clearable: true,
      showWordLimit: true,
    },
    labelWidth: 80,
  },
  layout: 'horizontal',
  showDefaultActions: false,
})

const [Modal, ModalApi] = useVbenModal({
  async onConfirm() {
    const { valid } = await FormApi.validate()
    if (!valid) return
    try {
      ModalApi.lock()
      const values = await FormApi.getValues()
      const params: Record<string, string> = {}
      if (formData.value?.params) {
        formData.value.params.forEach((param) => {
          params[param] = values[`param_${param}`]
        })
      }
      const data: SystemNotifyTemplate.NotifySendReqVO = {
        userId: values.userId,
        userType: values.userType,
        templateCode: formData.value?.code || '',
        templateParams: params,
      }

      await SystemNotifyTemplateApi.sendNotify(data)
      // 关闭并提示
      await ModalApi.close()
      emit('success')
      message.success($t('ui.actionMessage.operationSuccess'))
    } catch (error) {
      console.error('发送站内信失败', error)
    } finally {
      ModalApi.unlock()
    }
  },
  onOpened: async () => {
    formData.value = ModalApi.getData<SystemNotifyTemplate.NotifyTemplate>()
    const schema = buildFormSchema()
    FormApi.setState({ schema })
    await FormApi.setValues({
      content: formData.value.content,
      templateCode: formData.value.code,
    })
  },
})

/** 动态构建表单 schema */
const buildFormSchema = () => {
  const schema = useSendNotifyFormSchema()
  if (formData.value?.params) {
    formData.value.params.forEach((param: string) => {
      schema.push({
        fieldName: `param_${param}`,
        label: `参数 ${param}`,
        component: 'Input',
        rules: 'required',
        componentProps: {
          placeholder: `请输入参数 ${param}`,
        },
      })
    })
  }
  return schema
}
</script>

<template>
  <Modal title="测试发送站内信">
    <Form class="mr-4" />
  </Modal>
</template>
