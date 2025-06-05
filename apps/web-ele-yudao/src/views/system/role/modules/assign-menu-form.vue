<script lang="ts" setup>
import type { SystemMenu, SystemRole } from '#/api'

import { useVbenModal } from '@vben/common-ui'

import { useVbenForm } from '#/adapter/form'
import { SystemMenuApi, SystemPermissionApi } from '#/api'
import { $t } from '#/locales'

import { useAssignMenuFormSchema } from '../data'

const emit = defineEmits(['success'])

const message = useMessage()

const menuIds = ref<number[]>([]) // 菜单ID列表
const menuData = ref<SystemMenu.Menu[]>([]) // 菜单数据

const [Form, FormApi] = useVbenForm({
  commonConfig: {
    labelWidth: 80,
  },
  layout: 'horizontal',
  schema: useAssignMenuFormSchema(),
  showDefaultActions: false,
})

const [Modal, ModalApi] = useVbenModal({
  draggable: true,
  async onConfirm() {
    const { valid } = await FormApi.validate()
    if (!valid) return

    ModalApi.lock()
    // 提交表单
    const data = await FormApi.getValues()
    try {
      await SystemPermissionApi.assignRoleMenu({
        roleId: data.id,
        menuIds: menuIds.value,
      })
      // 关闭并提示
      await ModalApi.close()
      emit('success')
      message.success($t('ui.actionMessage.operationSuccess'))
    } finally {
      ModalApi.unlock()
    }
  },
  onOpened: async () => {
    const data = ModalApi.getData<SystemRole.Role>()
    if (!data?.id) return
    try {
      ModalApi.lock()
      // 加载角色菜单
      menuIds.value = await SystemPermissionApi.getRoleMenuList(data.id)
      // 加载菜单列表
      menuData.value = await SystemMenuApi.getMenuList()
      await FormApi.setValues(data)
    } finally {
      ModalApi.unlock()
    }
  },
})
</script>

<template>
  <Modal title="数据权限" class="w-[40%]">
    <Form class="mx-4">
      <template #menuIds>
        <div class="h-[260px] w-full">
          <TreeV2
            v-model="menuIds"
            show-checkbox
            :leafed="false"
            :data="menuData"
            :props="{ value: 'id', label: 'name' }" />
        </div>
      </template>
    </Form>
  </Modal>
</template>
