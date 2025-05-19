<script lang="ts" setup>
import type { SystemUserApi } from '#/api/system/user'

import { useVbenModal } from '@vben/common-ui'

import { useVbenForm } from '#/adapter/form'
import { SystemPermissionApi } from '#/api'
import { $t } from '#/locales'

import { useAssignRoleFormSchema } from '../data'

const emits = defineEmits(['success'])
const message = useMessage()
const [Form, formApi] = useVbenForm({
  commonConfig: {
    componentProps: {
      class: 'w-full',
      clearable: true,
    },
    formItemClass: 'col-span-2',
    labelWidth: 80,
  },
  layout: 'horizontal',
  schema: useAssignRoleFormSchema(),
  showDefaultActions: false,
})

const [Modal, modalApi] = useVbenModal({
  title: '分配角色',
  draggable: true,
  async onConfirm() {
    const { valid } = await formApi.validate()
    if (!valid) return
    modalApi.lock()
    // 提交表单
    const values = await formApi.getValues()
    try {
      await SystemPermissionApi.assignUserRole({
        userId: values.id,
        roleIds: values.roleIds,
      })
      // 关闭并提示
      await modalApi.close()
      emits('success')
      message.success($t('ui.actionMessage.operationSuccess'))
    } finally {
      modalApi.unlock()
    }
  },
  async onOpenChange(isOpen: boolean) {
    if (!isOpen) return
    // 加载数据
    const data = modalApi.getData<SystemUserApi.User>()
    if (!data?.id) return
    modalApi.lock()
    try {
      const roleIds = await SystemPermissionApi.getUserRoleList(data.id as number)
      // 设置到 values
      await formApi.setValues({ ...data, roleIds })
    } finally {
      modalApi.unlock()
    }
  },
})
</script>

<template>
  <Modal>
    <Form class="mr-4" />
  </Modal>
</template>
