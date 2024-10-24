<script setup lang="ts">
import { deptApi } from '#/api'
import { IconArrowRight } from '#/icons'
import { arrayToTree } from '#/utils'

defineOptions({
  name: 'DeptDialog',
})

const { rows = {} } = defineProps<{ rows: KeyValue }>()
const emit = defineEmits(['submit'])
const show = defineModel<boolean>()

function useFetchData() {
  const loading = ref(false)
  const dataset = ref<KeyValue[]>([])
  const parent = ref<KeyValue>({})
  const formData = ref<KeyValue>({ status: true })
  const title = ref('')
  const fetchData = async () => {
    if (rows && rows.id) {
      loading.value = true
      try {
        const result = await deptApi.list()
        formData.value = await deptApi.info(rows.id)
        dataset.value = arrayToTree(result, 'parent_id', (node: KeyValue) => {
          if (rows.parent_id === node.id) {
            parent.value = node
          }
        })
        title.value = `编辑部门[${rows.name}]`
      } finally {
        loading.value = false
      }
    } else {
      title.value = '创建部门'
      formData.value = { status: true }
    }
  }
  return { fetchData, formData, dataset, parent, loading, title }
}

const { fetchData, formData, dataset, loading, parent, title } = useFetchData()

function onNodeClick(node: KeyValue) {
  parent.value = node
}

async function onSubmit() {
  try {
    loading.value = true
    const method = rows.id ? deptApi.update : deptApi.create
    const dept = await method(formData.value)
    ElMessage.success('操作成功')
    emit('submit', dept)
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
      <el-form-item label="上级部门">
        <el-tree-select
          v-model="formData.parent_id"
          :data="dataset"
          :props="{ label: 'name' }"
          check-strictly
          clearable
          filterable
          value-key="id"
          @node-click="onNodeClick">
          <template #label>
            <el-breadcrumb :separator-icon="IconArrowRight">
              <template v-for="node in parent._path" :key="node.id">
                <el-breadcrumb-item>{{ node.name }}</el-breadcrumb-item>
              </template>
            </el-breadcrumb>
          </template>
        </el-tree-select>
      </el-form-item>
      <el-form-item label="部门名称" required>
        <el-input v-model="formData.name" clearable maxlength="10" />
      </el-form-item>
      <el-form-item label="排序值" required>
        <el-input-number v-model="formData.sort" :min="0" />
      </el-form-item>
      <el-form-item label="负责人">
        <el-input v-model="formData.leader" clearable maxlength="10" />
      </el-form-item>
      <el-form-item label="联系电话">
        <el-input v-model="formData.phone" clearable maxlength="11" />
      </el-form-item>
      <el-form-item label="邮箱地址">
        <el-input v-model="formData.email" clearable maxlength="50" />
      </el-form-item>
      <el-form-item label="启用状态">
        <el-switch v-model="formData.status" active-text="启用" inactive-text="禁用" inline-prompt />
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button @click="show = false">取消</el-button>
      <el-button type="primary" @click="onSubmit()">提交</el-button>
    </template>
  </el-dialog>
</template>
