<script lang="ts" setup>
import type { SystemUser } from '#/api/system/user'

import { useVbenModal } from '@vben/common-ui'

import { useVbenForm } from '#/adapter/form'
import { SystemPermissionApi } from '#/api'
import { $t } from '#/locales'

import { useAssignRoleFormSchema } from '../data'

interface FormType extends SystemUser.User {
  roleIds: number[]
}

const emits = defineEmits(['success'])

const message = useMessage()
const formValues = ref<Partial<FormType>>({})

const [Form, FormApi] = useVbenForm({
  commonConfig: {
    componentProps: {
      clearable: true,
    },
    labelWidth: 80,
  },
  layout: 'horizontal',
  schema: useAssignRoleFormSchema(),
  showDefaultActions: false,
})

const [Modal, ModalApi] = useVbenModal({
  title: '分配角色',
  draggable: true,
  async onConfirm() {
    const { valid } = await FormApi.validate()
    if (!valid) return
    ModalApi.lock()
    // 提交表单
    const values = await FormApi.getValues()
    try {
      await SystemPermissionApi.assignUserRole({
        userId: values.id,
        roleIds: values.roleIds,
      })
      // 关闭并提示
      await ModalApi.close()
      emits('success')
      message.success($t('ui.actionMessage.operationSuccess'))
    } finally {
      ModalApi.unlock()
    }
  },
  onOpened: async () => {
    try {
      ModalApi.lock()
      formValues.value = ModalApi.getData<SystemUser.User>()
      formValues.value.roleIds = await SystemPermissionApi.getUserRoleList(formValues.value.id!)
      await FormApi.setValues(formValues.value)
    } finally {
      ModalApi.unlock()
    }
  },
})
</script>

<template>
  <Modal>
    <Form class="mr-4" />
  </Modal>
</template>
