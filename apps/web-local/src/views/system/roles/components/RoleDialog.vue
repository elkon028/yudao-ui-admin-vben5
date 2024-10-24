<script setup lang="ts">
import { roleApi } from '#/api'
import { Scopes } from '#/utils'

defineOptions({
  name: 'RoleDialog',
})

const { rows = {} } = defineProps<{ rows: KeyValue }>()
const emit = defineEmits(['submit'])
const show = defineModel<boolean>()
function useFetchData() {
  const loading = ref(false)
  const formData = ref<KeyValue>({ scope: false, status: true })
  const title = ref('')
  const scope = reactive({ api: true, menu: true })
  const fetchData = async () => {
    if (rows && rows.id) {
      loading.value = true
      try {
        formData.value = await roleApi.info(rows.id)
        scope.menu = Scopes.verifyMenus(formData.value.scope)
        scope.api = Scopes.verifyApi(formData.value.scope)
        title.value = `编辑角色[${rows.name}]`
      } finally {
        loading.value = false
      }
    } else {
      title.value = '创建角色'
      scope.menu = true
      scope.api = true
      formData.value = { status: true }
    }
  }
  return { fetchData, formData, loading, scope, title }
}

const { fetchData, formData, loading, scope, title } = useFetchData()
const segmentedOptions = [
  { label: '不限制', value: false },
  { label: '自定义', value: true },
]
async function onSubmit() {
  try {
    loading.value = true
    formData.value.scope = Scopes.setVerifyMenus(formData.value.scope, scope.menu)
    formData.value.scope = Scopes.setVerifyApi(formData.value.scope, scope.api)
    const method = rows.id ? roleApi.update : roleApi.create
    const role = await method(formData.value)
    ElMessage.success('操作成功')
    emit('submit', role)
    show.value = false
  } catch {
    //
  } finally {
    loading.value = false
  }
}
</script>
<template>
  <el-dialog v-model="show" :title="title" draggable width="500" @opened="fetchData">
    <el-form :model="formData" label-width="100px" v-loading="loading">
      <el-form-item label="菜单权限">
        <el-segmented v-model="scope.menu" :options="segmentedOptions" />
      </el-form-item>
      <el-form-item label="API访问权限">
        <el-segmented v-model="scope.api" :options="segmentedOptions" />
      </el-form-item>
      <el-form-item label="角色名称" required>
        <el-input v-model="formData.name" clearable maxlength="10" />
      </el-form-item>
      <el-form-item label="角色描述">
        <el-input v-model="formData.remark" maxlength="100" show-word-limit type="textarea" />
      </el-form-item>
      <el-form-item label="角色状态">
        <el-switch v-model="formData.status" active-text="启用" inactive-text="禁用" inline-prompt />
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button @click="show = false">取消</el-button>
      <el-button type="primary" @click="onSubmit()">提交</el-button>
    </template>
  </el-dialog>
</template>
