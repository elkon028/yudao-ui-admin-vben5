<script lang="ts" setup>
import type { SystemMailTemplate } from '#/api'

import { useVbenModal } from '@vben/common-ui'

import { useVbenForm } from '#/adapter/form'
import { SystemMailTemplateApi } from '#/api'

import { useSendMailFormSchema } from '../data'

const emit = defineEmits(['success'])
const message = useMessage()
const formData = ref<SystemMailTemplate.MailTemplate>()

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
    ModalApi.lock()
    // 构建发送请求
    const values = await FormApi.getValues()
    const params: Record<string, string> = {}
    if (formData.value?.params) {
      formData.value.params.forEach((param: string) => {
        params[param] = values[`param_${param}`]
      })
    }
    const data: SystemMailTemplate.MailSendReqVO = {
      mail: values.mail,
      templateCode: formData.value?.code || '',
      templateParams: params,
    }

    // 提交表单
    try {
      await SystemMailTemplateApi.sendMail(data)
      // 关闭并提示
      await ModalApi.close()
      emit('success')
      message.success('邮件发送成功')
    } catch (error) {
      console.error('发送邮件失败', error)
    } finally {
      ModalApi.unlock()
    }
  },
  onOpened: async () => {
    formData.value = ModalApi.getData<SystemMailTemplate.MailTemplate>()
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
  const schema = useSendMailFormSchema()
  if (formData.value?.params) {
    formData.value.params?.forEach((param: string) => {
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
  <Modal title="测试发送邮件">
    <Form class="mr-4" />
  </Modal>
</template>
