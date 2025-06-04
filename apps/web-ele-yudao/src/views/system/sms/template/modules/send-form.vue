<script lang="ts" setup>
import type { SystemSmsTemplate } from '#/api'

import { useVbenModal } from '@vben/common-ui'

import { useVbenForm } from '#/adapter/form'
import { SystemSmsTemplateApi } from '#/api'

import { useSendSmsFormSchema } from '../data'

const emit = defineEmits(['success'])
const message = useMessage()

const formData = ref<SystemSmsTemplate.SmsTemplate>()

const [Form, FormApi] = useVbenForm({
  commonConfig: {
    componentProps: {
      clearable: true,
      showWordLimit: true,
    },
    labelWidth: 200,
  },
  layout: 'horizontal',
  showDefaultActions: false,
})

const [Modal, ModalApi] = useVbenModal({
  async onConfirm() {
    const { valid } = await FormApi.validate()
    if (!valid) return
    ModalApi.lock()
    // 构建发送请求
    const values = await FormApi.getValues()
    const params: Record<string, string> = {}
    if (formData.value?.params) {
      formData.value.params.forEach((param) => {
        params[param] = values[`param_${param}`]
      })
    }
    const data: SystemSmsTemplate.SmsSendReqVO = {
      mobile: values.mobile,
      templateCode: formData.value?.code || '',
      templateParams: params,
    }

    // 提交表单
    try {
      await SystemSmsTemplateApi.sendSms(data)
      // 关闭并提示
      await ModalApi.close()
      emit('success')
      message.success('短信发送成功')
    } catch (error) {
      console.error('发送短信失败', error)
    } finally {
      ModalApi.unlock()
    }
  },
  onOpened: async () => {
    formData.value = ModalApi.getData<SystemSmsTemplate.SmsTemplate>()
    // 更新 form schema
    const schema = buildFormSchema()
    FormApi.setState({ schema })
    await FormApi.setValues({
      content: formData.value.content,
    })
  },
})

/** 动态构建表单 schema */
const buildFormSchema = () => {
  const schema = useSendSmsFormSchema()
  if (formData.value?.params) {
    formData.value.params.forEach((param) => {
      schema.push({
        fieldName: `param_${param}`,
        label: `参数 ${param}`,
        component: 'Input',
        componentProps: {
          placeholder: `请输入参数 ${param}`,
        },
        rules: 'required',
      })
    })
  }
  return schema
}
</script>

<template>
  <Modal title="发送短信" class="w-1/2">
    <Form class="mr-4" />
  </Modal>
</template>
