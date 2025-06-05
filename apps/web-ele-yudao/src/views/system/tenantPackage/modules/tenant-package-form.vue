<script lang="ts" setup>
import type { SystemMenu, SystemTenantPackage } from '#/api'

import { useVbenModal } from '@vben/common-ui'

import { useVbenForm } from '#/adapter/form'
import { SystemMenuApi, SystemTenantPackageApi } from '#/api'
import { $t } from '#/locales'

import { useMainFormSchema } from '../data'

const emits = defineEmits(['success'])
const message = useMessage()
const menuData = ref<SystemMenu.Menu[]>([])
const formData = ref<Partial<SystemTenantPackage.TenantPackage>>({})
const getTitle = computed(() => {
  return formData.value?.id ? $t('ui.actionTitle.edit', ['套餐']) : $t('ui.actionTitle.create', ['套餐'])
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
  draggable: true,
  onConfirm: async () => {
    try {
      ModalApi.lock()
      const { valid } = await FormApi.validate()
      if (!valid) return
      const data = await FormApi.getValues<SystemTenantPackage.TenantPackage>()
      await (data.id
        ? SystemTenantPackageApi.updateTenantPackage(data)
        : SystemTenantPackageApi.createTenantPackage(data))
      ModalApi.close()
      message.success('操作成功')
      emits('success')
    } finally {
      ModalApi.unlock()
    }
  },
  onOpened: async () => {
    try {
      ModalApi.lock()
      menuData.value = await SystemMenuApi.getSimpleMenusList()
      formData.value = ModalApi.getData<SystemTenantPackage.TenantPackage>()
      if (formData.value.id) {
        formData.value = await SystemTenantPackageApi.getTenantPackage(formData.value.id)
      }
      await FormApi.setValues(formData.value)
    } finally {
      ModalApi.unlock()
    }
  },
})
</script>
<template>
  <Modal :title="getTitle" class="w-[800px]">
    <Form class="mr-4">
      <template #menuIds>
        <div class="h-[260px] w-full">
          <TreeV2
            v-model="formData.menuIds!"
            show-checkbox
            :leafed="false"
            :data="menuData"
            :props="{ value: 'id', label: 'name' }" />
        </div>
      </template>
    </Form>
  </Modal>
</template>
