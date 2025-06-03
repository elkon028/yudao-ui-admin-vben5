<script lang="ts" setup>
import type { SystemDept, SystemRole } from '#/api'

import { useVbenModal } from '@vben/common-ui'

import { useVbenForm } from '#/adapter/form'
import { SystemDeptApi, SystemPermissionApi, SystemRoleApi } from '#/api'
import { $t } from '#/locales'
import { SystemDataScopeEnum } from '#/utils'

import { useAssignDataPermissionFormSchema } from '../data'

const emit = defineEmits(['success'])
const message = useMessage()
const deptData = ref<SystemDept.Dept[]>([]) // 部门数据列表
const strictly = ref(true) // 是否父子联动

const formValues = ref<Partial<SystemRole.Role>>({ dataScopeDeptIds: [] }) // 表单值

const [Form, FormApi] = useVbenForm({
  commonConfig: {
    componentProps: {
      clearable: true,
    },
    labelWidth: 80,
  },
  layout: 'horizontal',
  schema: useAssignDataPermissionFormSchema(),
  showDefaultActions: false,
})

const [Modal, ModalApi] = useVbenModal({
  draggable: true,
  async onConfirm() {
    FormApi.setFieldValue('dataScopeDeptIds', formValues.value.dataScopeDeptIds)
    const { valid } = await FormApi.validate()
    if (!valid) return
    ModalApi.lock()
    formValues.value = await FormApi.getValues()
    try {
      await SystemPermissionApi.assignRoleDataScope({
        roleId: formValues.value.id!,
        dataScope: formValues.value.dataScope!,
        dataScopeDeptIds:
          formValues.value.dataScope! === SystemDataScopeEnum.DEPT_CUSTOM ? formValues.value.dataScopeDeptIds! : [],
      })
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
      // 加载部门列表
      deptData.value = await SystemDeptApi.getDeptList()
      formValues.value = ModalApi.getData<SystemRole.Role>()
      if (formValues.value.id) {
        formValues.value = await SystemRoleApi.getRole(formValues.value.id)
      }
      await FormApi.setValues(formValues.value)
    } finally {
      ModalApi.unlock()
    }
  },
})
</script>

<template>
  <Modal title="数据权限" class="w-[40%]">
    <Form class="mr-4">
      <template #dataScopeDeptIds>
        <div class="h-[260px] w-full">
          <Tree
            v-model="formValues.dataScopeDeptIds!"
            show-checkbox
            :leafed="false"
            :data="deptData"
            :props="{ value: 'id', label: 'name' }"
            :strictly="strictly">
            <template #header>
              <el-checkbox v-model="strictly">父子联动</el-checkbox>
            </template>
          </Tree>
        </div>
      </template>
    </Form>
  </Modal>
</template>
