<script setup lang="ts">
import { userApi } from '#/api'
import { IconInfoFilled } from '#/icons'

import SelectDept from './SelectDept.vue'
import SelectRole from './SelectRole.vue'

const { rows = {} } = defineProps<{ rows: KeyValue }>()
const emit = defineEmits(['submit'])
const show = defineModel<boolean>()

function useFetchData() {
  const loading = ref(false)
  const formData = ref<KeyValue>({ roles: [] })

  const fetchData = async () => {
    if (rows && rows.id) {
      loading.value = true
      try {
        formData.value = await userApi.info(rows.id)
      } finally {
        loading.value = false
      }
    }
  }

  return { fetchData, formData, loading }
}

const { fetchData, formData, loading } = useFetchData()

async function onSubmit() {
  loading.value = true
  try {
    const method = rows.id ? userApi.update : userApi.create
    const user = await method(formData.value)
    ElMessage.success('操作成功')
    emit('submit', user)
    show.value = false
  } catch {
    //
  } finally {
    loading.value = false
  }
}

async function onSuccess(event: KeyValue) {
  loading.value = true
  try {
    const user = await userApi.avatar({
      pk: formData.value.id,
      avatar: event.src,
    })
    ElMessage.success('操作成功')
    emit('submit', user)
  } catch {
    //
  } finally {
    loading.value = false
  }
}
</script>
<template>
  <el-dialog v-model="show" draggable title="修改用户" width="500" @opened="fetchData">
    <ElRow :gutter="16" v-loading="loading">
      <ElCol :span="8" class="text-center">
        <OssUpload :size="80" circle path="avatar" @on-success="onSuccess">
          <template #default="{ src }">
            <Avatar :alt="formData.username" :size="80" :src="src || formData.avatar" />
          </template>
        </OssUpload>
        <div class="p-2">{{ formData.username }}</div>
      </ElCol>
      <ElCol :span="16">
        <el-form :model="formData">
          <el-form-item label="部门">
            <SelectDept v-model="formData.dept_id" />
          </el-form-item>
          <el-form-item label="角色">
            <SelectRole v-model="formData.roles" />
          </el-form-item>
          <el-form-item label="昵称">
            <el-input v-model="formData.nickname" clearable maxlength="15" />
          </el-form-item>
          <el-form-item label="手机">
            <el-input v-model="formData.mobile" clearable maxlength="11" />
          </el-form-item>
          <el-form-item label="邮箱">
            <el-input v-model="formData.email" maxlength="50" />
          </el-form-item>
          <el-space>
            <el-form-item label="后台登录">
              <el-switch v-model="formData.is_staff" active-text="是" inactive-text="否" inline-prompt />
            </el-form-item>
            <el-form-item label="多点登录">
              <el-switch v-model="formData.is_multipoint" active-text="是" inactive-text="否" inline-prompt />
            </el-form-item>
          </el-space>
          <el-space>
            <el-form-item label="启用状态">
              <el-switch v-model="formData.status" active-text="是" inactive-text="否" inline-prompt />
            </el-form-item>
            <el-form-item label="超级管理员">
              <el-switch v-model="formData.is_super" active-text="是" disabled inactive-text="否" inline-prompt />
            </el-form-item>
          </el-space>
          <el-form-item label="密码">
            <el-input v-model="formData.password" clearable maxlength="20" type="password" />
            <el-text type="info">
              <IconInfoFilled />
              <span>留空则不修改密码</span>
            </el-text>
          </el-form-item>
        </el-form>
      </ElCol>
    </ElRow>

    <template #footer>
      <el-button @click="show = false">取消</el-button>
      <el-button type="primary" @click="onSubmit()">提交</el-button>
    </template>
  </el-dialog>
</template>
