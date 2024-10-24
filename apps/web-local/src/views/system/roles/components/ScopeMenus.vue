<script setup lang="ts">
import type Node from 'element-plus/es/components/tree/src/model/node'

import { useRoutesFormat } from '#/hooks'
import { Scopes, uniq } from '#/utils'

defineOptions({
  name: 'ScopeMenus',
})

const { rows = {} } = defineProps<{ rows: KeyValue }>()
const menusModel = defineModel()
const router = useRouter()
const treeRef = ref()
const expandAll = ref(true)
const selected = computed(() => {
  if (treeRef.value) {
    return [...treeRef.value.getHalfCheckedKeys(), ...treeRef.value.getCheckedKeys()].length
  }
  return 0
})

function useFetchData() {
  const loading = ref(false)
  const dataset = ref<KeyValue[]>([])
  const dataTree = ref<KeyValue[]>([])
  const disabled = ref(true)

  const fetchData = async () => {
    if (rows && rows.id) {
      disabled.value = !Scopes.verifyMenus(rows.scope)
      loading.value = true
      try {
        const routes = router.getRoutes().filter((route) => route.children && route.children.length > 0)
        dataTree.value = useRoutesFormat(routes, (route: KeyValue) => {
          route.disabled = disabled.value
          dataset.value.push(route)
        })
      } finally {
        loading.value = false
      }
    }
  }

  watchEffect(async () => await fetchData())

  return { dataset, dataTree, disabled, loading }
}

const { dataset, dataTree, disabled, loading } = useFetchData()

function useChecked() {
  const checkAll = ref(false) // 全选状态
  const isIndeterminate = ref(false) // 半选状态

  watchEffect(() => {
    checkAll.value = selected.value === dataset.value.length
    isIndeterminate.value = selected.value > 0 && selected.value !== dataset.value.length
  })

  return { checkAll, isIndeterminate }
}

const { checkAll, isIndeterminate } = useChecked()

function onExpandAll() {
  // 折叠/展开
  Object.entries(treeRef.value.store.nodesMap).forEach(([_, node]: [string, any]) => {
    node.expanded = expandAll.value
  })
}

const checked = computed(() => {
  // 设置节点选中(末级)
  return dataset.value.reduce((result: string[], item: KeyValue): string[] => {
    if (item.children.length === 0 && rows.menus.includes(item.path)) {
      result.push(item.path)
    }
    return result
  }, [])
})

function onCheckAll() {
  // 全选/全不选(末级)
  const keys = checkAll.value
    ? dataset.value.reduce((paths: string[], item: KeyValue): string[] => {
        if (item.children.length === 0) {
          paths.push(item.path)
        }
        return paths
      }, [])
    : []
  treeRef.value.setCheckedKeys(keys)
  menusModel.value = checkAll.value ? uniq(keys) : []
}

function onChecked(_: Node, { checkedKeys }: { checkedKeys: string[] }) {
  menusModel.value = uniq(checkedKeys)
}
</script>
<template>
  <div class="flex h-full flex-col gap-2" v-loading="loading">
    <div>
      <el-text size="small" tag="p" type="info">仅控制菜单是否显示</el-text>
      <el-text v-if="disabled" size="small" type="danger">当前角色 “不限制” 菜单权限，无需自定义设置</el-text>
    </div>
    <div>
      <el-checkbox
        v-model="checkAll"
        :disabled="disabled"
        :indeterminate="isIndeterminate"
        label="全选"
        @change="onCheckAll()" />
      <el-checkbox v-model="expandAll" :disabled="disabled" label="展开/折叠" @change="onExpandAll()" />
    </div>
    <div class="flex-1 overflow-y-auto">
      <el-tree
        ref="treeRef"
        :data="dataTree"
        :default-checked-keys="checked"
        :props="{ class: () => 'is-flex' }"
        default-expand-all
        node-key="path"
        show-checkbox
        @check="onChecked" />
    </div>
  </div>
</template>
