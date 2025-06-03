<script lang="ts" setup>
import type { FormInstance } from 'element-plus'

import type { SystemMenu, SystemTenantPackage } from '#/api'

import { useVbenModal } from '@vben/common-ui'

import { SystemMenuApi, SystemTenantPackageApi } from '#/api'
import { $t } from '#/locales'
import { DICT_TYPE, getIntDictOptions } from '#/utils'

const emits = defineEmits(['success'])
const message = useMessage()
const modalData = ref<any>({})
const menuData = ref<SystemMenu.Menu[]>([])
const getTitle = computed(() => {
  return formData.value?.id ? $t('ui.actionTitle.edit', ['租户套餐']) : $t('ui.actionTitle.create', ['租户套餐'])
})

const formRef = ref<FormInstance>()
const formData = ref<SystemTenantPackage.TenantPackage>({} as SystemTenantPackage.TenantPackage)
const formRules = reactive({
  name: [{ required: true, message: '套餐名不能为空', trigger: 'blur' }],
  status: [{ required: true, message: '状态不能为空', trigger: 'blur' }],
  menuIds: [{ required: true, message: '菜单权限不能为空', trigger: 'blur' }],
})

const [Modal, modalApi] = useVbenModal({
  draggable: true,
  onOpenChange: async (isOpen) => {
    if (isOpen) {
      menuData.value = await SystemMenuApi.getSimpleMenusList()
    }
  },
  onOpened: async () => {
    formData.value = { status: 0 } as SystemTenantPackage.TenantPackage
    modalData.value = await modalApi.lock().getData()
    if (modalData.value.id) {
      formData.value = await SystemTenantPackageApi.getTenantPackage(modalData.value.id)
    }
    modalApi.unlock()
  },
  onConfirm: async () => {
    try {
      modalApi.lock()
      await formRef.value?.validate()
      await (formData.value?.id
        ? SystemTenantPackageApi.updateTenantPackage(formData.value)
        : SystemTenantPackageApi.createTenantPackage(formData.value!))
      modalApi.close()
      message.success('操作成功')
      emits('success', formData.value)
    } finally {
      modalApi.unlock()
    }
  },
})

const dictOptions = getIntDictOptions(DICT_TYPE.COMMON_STATUS)
</script>
<template>
  <Modal :title="getTitle" content-class="pr-4" class="w-[800px]">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px">
      <el-form-item label="套餐名" prop="name" required>
        <el-input v-model="formData.name" placeholder="请输入套餐名" clearable maxlength="20" show-word-limit />
      </el-form-item>
      <el-form-item label="菜单权限" prop="menuIds" required>
        <div class="h-[260px] w-full">
          <Tree
            v-model="formData.menuIds"
            show-checkbox
            :leafed="false"
            :data="menuData"
            :props="{ value: 'id', label: 'name' }" />
        </div>
      </el-form-item>
      <el-form-item label="状态" prop="status" required>
        <el-radio-group v-model="formData.status">
          <template v-for="dict in dictOptions" :key="dict.value">
            <el-radio :value="dict.value">
              {{ dict.label }}
            </el-radio>
          </template>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="备注" prop="remark">
        <el-input v-model="formData.remark" placeholder="请输入备注" clearable maxlength="100" show-word-limit />
      </el-form-item>
    </el-form>
  </Modal>
</template>
