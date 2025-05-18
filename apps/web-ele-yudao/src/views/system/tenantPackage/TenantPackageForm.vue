<script lang="ts" setup>
import { useVbenModal } from '@vben/common-ui'

import { SystemTenantPackageApi } from '#/api'
import { DICT_TYPE, getIntDictOptions } from '#/utils'

import MemuOptions from './MenuOptions.vue'

const emits = defineEmits(['submit'])
const message = useMessage()
const modalData = ref<any>({})
const modalTitle = computed(() => (modalData.value.id ? '编辑租户套餐' : '新增租户套餐'))

const formRef = ref<any>()
const formData = ref<any>({})
const formRules = reactive({
  name: [{ required: true, message: '套餐名不能为空', trigger: 'blur' }],
  status: [{ required: true, message: '状态不能为空', trigger: 'blur' }],
  menuIds: [{ required: true, message: '菜单权限不能为空', trigger: 'blur' }],
})

const [Modal, modalApi] = useVbenModal({
  draggable: true,
  onOpened: async () => {
    formData.value = { status: 0 }
    modalData.value = await modalApi.lock().getData()
    modalApi.setState({ title: modalTitle.value })
    if (modalData.value.id) {
      formData.value = await SystemTenantPackageApi.getTenantPackage(modalData.value.id)
    }
    modalApi.unlock()
  },
  onConfirm: async () => {
    try {
      modalApi.lock()
      await formRef.value.validate()
      await (formData.value.id
        ? SystemTenantPackageApi.updateTenantPackage(formData.value)
        : SystemTenantPackageApi.createTenantPackage(formData.value))
      modalApi.close()
      message.success('操作成功')
      emits('submit', formData.value)
    } finally {
      modalApi.unlock()
    }
  },
})
</script>
<template>
  <Modal content-class="pr-4" class="w-[800px]">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px">
      <el-form-item label="套餐名" prop="name" required>
        <el-input v-model="formData.name" placeholder="请输入套餐名" clearable maxlength="20" show-word-limit />
      </el-form-item>
      <el-form-item label="菜单权限" prop="menuIds" required>
        <MemuOptions v-model="formData.menuIds" />
      </el-form-item>
      <el-form-item label="状态" prop="status" required>
        <el-radio-group v-model="formData.status">
          <template v-for="dict in getIntDictOptions(DICT_TYPE.COMMON_STATUS)" :key="dict.value">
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
