<script lang="ts" setup>
import { useVbenModal } from '@vben/common-ui'

import { SystemTenantApi, SystemTenantPackageApi } from '#/api'
import { DICT_TYPE, getIntDictOptions } from '#/utils'

const emits = defineEmits(['submit'])
const message = useMessage()
const modalData = ref<any>({})
const modalTitle = computed(() => (modalData.value.id ? '编辑租户' : '新增租户'))

const formRef = ref<any>()
const formData = ref<any>({})
const formRules = reactive({
  name: [{ required: true, message: '租户名不能为空', trigger: 'blur' }],
  packageId: [{ required: true, message: '租户套餐不能为空', trigger: 'blur' }],
  contactName: [{ required: true, message: '联系人不能为空', trigger: 'blur' }],
  status: [{ required: true, message: '租户状态不能为空', trigger: 'blur' }],
  accountCount: [{ required: true, message: '账号额度不能为空', trigger: 'blur' }],
  expireTime: [{ required: true, message: '过期时间不能为空', trigger: 'blur' }],
  website: [{ required: true, message: '绑定域名不能为空', trigger: 'blur' }],
  username: [{ required: true, message: '用户名称不能为空', trigger: 'blur' }],
  password: [{ required: true, message: '用户密码不能为空', trigger: 'blur' }],
})
const packageList = ref<SystemTenantPackageApi.SystemTenantPackageApi.TenantPackage[]>([])

const disabled = computed(() => formData.value.packageId === 0)
const [Modal, modalApi] = useVbenModal({
  draggable: true,
  onOpened: async () => {
    formData.value = { status: 0 }
    modalData.value = await modalApi.lock().getData()
    modalApi.setState({ title: modalTitle.value })
    packageList.value = await SystemTenantPackageApi.getTenantPackageList()
    if (modalData.value.id) {
      formData.value = await SystemTenantApi.getTenant(modalData.value.id)
    }
    modalApi.unlock()
  },
  onConfirm: async () => {
    try {
      modalApi.lock()
      await formRef.value.validate()
      await (formData.value.id
        ? SystemTenantApi.updateTenant(formData.value)
        : SystemTenantApi.createTenant(formData.value))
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
  <Modal content-class="pr-4">
    <el-form ref="formRef" :model="formData" :rules="formRules" :disabled="disabled" label-width="100px">
      <el-form-item label="租户名" prop="name">
        <el-input v-model="formData.name" placeholder="请输入租户名" maxlength="20" show-word-limit />
      </el-form-item>
      <el-form-item label="租户套餐" prop="packageId">
        <el-select v-model="formData.packageId" clearable placeholder="请选择租户套餐">
          <el-option v-for="item in packageList" :key="item.id" :label="item.name" :value="item.id" />
        </el-select>
      </el-form-item>
      <el-form-item label="联系人" prop="contactName">
        <el-input v-model="formData.contactName" placeholder="请输入联系人" maxlength="10" show-word-limit />
      </el-form-item>
      <el-form-item label="联系手机" prop="contactMobile">
        <el-input v-model="formData.contactMobile" placeholder="请输入联系手机" maxlength="11" show-word-limit />
      </el-form-item>
      <el-form-item v-if="formData.id === undefined" label="用户名称" prop="username">
        <el-input v-model="formData.username" placeholder="请输入用户名称" maxlength="20" show-word-limit />
      </el-form-item>
      <el-form-item v-if="formData.id === undefined" label="用户密码" prop="password">
        <el-input
          v-model="formData.password"
          type="password"
          placeholder="请输入用户密码"
          show-password
          maxlength="20"
          show-word-limit />
      </el-form-item>
      <el-form-item label="账号额度" prop="accountCount">
        <el-input-number
          v-model="formData.accountCount"
          :min="0"
          controls-position="right"
          placeholder="请输入账号额度" />
      </el-form-item>
      <el-form-item label="过期时间" prop="expireTime">
        <el-date-picker
          v-model="formData.expireTime"
          clearable
          placeholder="请选择过期时间"
          type="date"
          value-format="x" />
      </el-form-item>
      <el-form-item label="绑定域名" prop="website">
        <el-input v-model="formData.website" placeholder="请输入绑定域名" maxlength="50" show-word-limit />
      </el-form-item>
      <el-form-item label="租户状态" prop="status">
        <el-radio-group v-model="formData.status">
          <template v-for="dict in getIntDictOptions(DICT_TYPE.COMMON_STATUS)" :key="dict.value">
            <el-radio :value="dict.value">
              {{ dict.label }}
            </el-radio>
          </template>
        </el-radio-group>
      </el-form-item>
    </el-form>
    <template #prepend-footer>
      <el-alert
        v-if="disabled"
        :closable="false"
        title="系统租户不能修改/删除，如需修改请联系管理员！"
        type="warning" />
    </template>
  </Modal>
</template>
