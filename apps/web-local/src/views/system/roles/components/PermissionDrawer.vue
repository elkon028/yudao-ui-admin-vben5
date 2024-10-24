<script setup lang="ts">
import { roleApi } from '#/api'

import ScopeAPI from './ScopeAPI.vue'
import ScopeMenus from './ScopeMenus.vue'

defineOptions({
  name: 'PermissionDrawer',
})

const { rows = {} } = defineProps<{ rows: KeyValue }>()
const emit = defineEmits(['submit'])
const show = defineModel<boolean>()
const menus = ref([])
const apiurls = ref([])
const loading = ref(false)
const tabIndex = ref('menu')

function onOpened() {
  tabIndex.value = 'menu'
}

async function onSubmit() {
  loading.value = true
  try {
    const result = await roleApi.updatePermission({ apiurls: apiurls.value, id: rows.id, menus: menus.value })
    ElMessage.success('操作成功')
    show.value = false
    emit('submit', result)
  } finally {
    loading.value = false
  }
}
</script>
<template>
  <el-drawer v-model="show" :title="`[${rows.name}]角色权限`" size="500" @opened="onOpened">
    <el-tabs v-model="tabIndex" class="h-full">
      <el-tab-pane label="菜单权限" name="menu">
        <ScopeMenus v-model="menus" :rows="rows" />
      </el-tab-pane>
      <el-tab-pane label="API访问权限" name="api">
        <ScopeAPI v-model="apiurls" :rows="rows" />
      </el-tab-pane>
    </el-tabs>
    <template #footer>
      <el-button @click="show = false">取消</el-button>
      <el-button type="primary" @click="onSubmit()">提交</el-button>
    </template>
  </el-drawer>
</template>
