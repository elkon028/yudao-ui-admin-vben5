<script lang="ts" setup>
import type { SystemMenu } from '#/api'

import { useVbenModal } from '@vben/common-ui'

import { useVbenForm } from '#/adapter/form'
import { SystemMenuApi } from '#/api'
import { $t } from '#/locales'

import { useMainFormSchema } from '../data'

const emit = defineEmits(['success'])

const message = useMessage()

const formValues = ref<SystemMenu.Menu>()
const getTitle = computed(() =>
  formValues.value?.id ? $t('ui.actionTitle.edit', ['菜单']) : $t('ui.actionTitle.create', ['菜单']),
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
  draggable: true,
  async onConfirm() {
    const { valid } = await FormApi.validate()
    if (!valid) return
    ModalApi.lock()
    // 提交表单
    const data = (await FormApi.getValues()) as SystemMenu.Menu
    try {
      await (formValues.value?.id ? SystemMenuApi.updateMenu(data) : SystemMenuApi.createMenu(data))
      // 关闭并提示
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
      formValues.value = ModalApi.getData<SystemMenu.Menu>()
      if (formValues.value.id) {
        formValues.value = await SystemMenuApi.getMenu(formValues.value.id)
      }
      await FormApi.setValues(formValues.value)
    } finally {
      ModalApi.unlock()
    }
  },
})
</script>

<template>
  <Modal class="w-[40%]" :title="getTitle">
    <Form class="mr-4" />
  </Modal>
</template>
