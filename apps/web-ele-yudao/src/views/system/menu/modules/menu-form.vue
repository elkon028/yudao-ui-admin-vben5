<script lang="ts" setup>
import type { SystemMenu } from '#/api'

import { useVbenModal } from '@vben/common-ui'

import { useVbenForm } from '#/adapter/form'
import { SystemMenuApi } from '#/api'
import { $t } from '#/locales'

import { useMainFormSchema } from '../data'

const emit = defineEmits(['success'])

const message = useMessage()

const formData = ref<SystemMenu.Menu>()
const getTitle = computed(() =>
  formData.value?.id ? $t('ui.actionTitle.edit', ['菜单']) : $t('ui.actionTitle.create', ['菜单']),
)

const [Form, FormApi] = useVbenForm({
  commonConfig: {
    componentProps: {
      clearable: true,
      showWordLimit: true,
    },
    formItemClass: 'col-span-2',
    labelWidth: 100,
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
    const data = (await FormApi.getValues()) as SystemMenu.Menu
    try {
      await (formData.value?.id ? SystemMenuApi.updateMenu(data) : SystemMenuApi.createMenu(data))
      // 关闭并提示
      await ModalApi.close()
      emit('success')
      message.success($t('ui.actionMessage.operationSuccess'))
    } finally {
      ModalApi.unlock()
    }
  },
  async onOpenChange(isOpen: boolean) {
    if (!isOpen) {
      formData.value = undefined
      return
    }
    // 加载数据
    let data = ModalApi.getData<SystemMenu.Menu>()
    if (!data) return
    if (data.id) {
      ModalApi.lock()
      try {
        data = await SystemMenuApi.getMenu(data.id)
      } finally {
        ModalApi.unlock()
      }
    }
    // 设置到 values
    formData.value = data
    await FormApi.setValues(formData.value)
  },
})
</script>

<template>
  <Modal class="w-[40%]" :title="getTitle">
    <Form class="mr-4" />
  </Modal>
</template>
