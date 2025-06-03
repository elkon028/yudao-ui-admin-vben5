<script lang="ts" setup>
import type { SystemTenant } from '#/api'

import { useVbenModal } from '@vben/common-ui'

import { useVbenForm } from '#/adapter/form'
import { SystemTenantApi } from '#/api'
import { $t } from '#/locales'

import { useMainFormSchema } from '../data'

const emits = defineEmits(['success'])
const message = useMessage()
const formData = ref<SystemTenant.Tenant>()
const getTitle = computed(() => {
  return formData.value?.id ? $t('ui.actionTitle.edit', ['租户']) : $t('ui.actionTitle.create', ['租户'])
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
  onOpened: async () => {
    formData.value = undefined
    // 加载数据
    const data = ModalApi.getData<SystemTenant.Tenant>()
    if (!data?.id) return
    try {
      ModalApi.lock()
      formData.value = await SystemTenantApi.getTenant(data.id)
      ModalApi.setState({ confirmDisabled: formData.value?.packageId === 0 })
      // 设置到 values
      await FormApi.setValues(formData.value)
    } finally {
      ModalApi.unlock()
    }
  },
  onConfirm: async () => {
    const { valid } = await FormApi.validate()
    if (!valid) return
    ModalApi.lock()
    // 提交表单
    const data = (await FormApi.getValues()) as SystemTenant.Tenant
    try {
      await (formData.value?.id ? SystemTenantApi.updateTenant(data) : SystemTenantApi.createTenant(data))
      // 关闭并提示
      await ModalApi.close()
      emits('success')
      message.success($t('ui.actionMessage.operationSuccess'))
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
