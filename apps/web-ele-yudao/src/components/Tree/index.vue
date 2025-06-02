<script setup lang="ts">
import type { TreeData, TreeInfoType, TreeKey, TreeNodeData, TreeProps } from './types'

import { ElTreeV2 } from 'element-plus'

import { arrayToTree } from '#/utils'

const props = withDefaults(defineProps<TreeProps>(), {
  data: () => [],
  props: () => ({ value: 'id', label: 'name', children: 'children', disabled: 'disabled' }),
  transform: true,
  showCheckbox: false,
  checkStrictly: false,
})

const emit = defineEmits([
  'update:modelValue',
  'update:checkedKeys',
  'update:checkedNodes',
  'update:halfCheckedKeys',
  'update:halfCheckedNodes',
])

const modelValue = defineModel<TreeKey[]>('modelValue', { default: () => [] })
const checkedKeys = defineModel<TreeKey[]>('checkedKeys', { default: () => [] })
const checkedNodes = defineModel<TreeData>('checkedNodes', { default: () => [] })
const halfCheckedKeys = defineModel<TreeKey[]>('halfCheckedKeys', { default: () => [] })
const halfCheckedNodes = defineModel<TreeData>('halfCheckedNodes', { default: () => [] })

const searchValue = ref('')
const rootRef = ref<HTMLElement>()
const treeRef = ref<InstanceType<typeof ElTreeV2>>()

const { height } = useElementSize(rootRef)

const checkedAll = ref(false)
const expandAll = ref(true)
const checkedIndeterminate = ref(false)

function useCheckedKeys() {
  checkedKeys.value = itemData.value.reduce((result: TreeKey[], cur) => {
    if (modelValue.value.includes(cur[props.props!.value])) {
      if (cur.isLeaf && !props.checkStrictly) {
        result.push(cur[props.props!.value])
      } else if (props.checkStrictly) {
        result.push(cur[props.props!.value])
      }
    }
    return result
  }, [])
}

function useCheckedAll() {
  checkedAll.value = checkedKeys.value.length > 0 && checkedKeys.value.length === itemData.value.length
  checkedIndeterminate.value = checkedKeys.value.length > 0 && checkedKeys.value.length !== itemData.value.length
}

function useTreeData() {
  const treeData = ref<TreeData>([])
  const itemData = ref<TreeData>([])
  watchEffect(() => {
    console.log('watchEffect')
    if (treeRef.value && props.transform) {
      treeData.value = arrayToTree(props.data, (current) => {
        itemData.value.push(current)
      })
      useCheckedKeys()
      useCheckedAll()
    }
  })
  return { treeData, itemData }
}

const { treeData, itemData } = useTreeData()

function onCheckAll() {
  if (checkedAll.value) {
    treeRef.value?.setCheckedKeys(itemData.value.map((item) => item[props.props!.value]))
  } else {
    treeRef.value?.setCheckedKeys([])
  }
}

function onExpandAll() {
  if (expandAll.value) {
    treeRef.value?.setExpandedKeys(itemData.value.map((item) => item[props.props!.value]))
  } else {
    treeRef.value?.setExpandedKeys([])
  }
}

function onCheck(_data: TreeNodeData, info: TreeInfoType) {
  checkedKeys.value = info.checkedKeys
  checkedNodes.value = info.checkedNodes
  halfCheckedKeys.value = info.halfCheckedKeys
  halfCheckedNodes.value = info.halfCheckedNodes

  useCheckedAll()

  if (props.checkStrictly) {
    emit('update:modelValue', [...checkedKeys.value, ...halfCheckedKeys.value])
  } else {
    emit('update:modelValue', checkedKeys.value)
  }

  emit('update:checkedKeys', info.checkedKeys)
  emit('update:checkedNodes', info.checkedNodes)
  emit('update:halfCheckedKeys', info.halfCheckedKeys)
  emit('update:halfCheckedNodes', info.halfCheckedNodes)
}
</script>
<template>
  <el-card
    class="flex size-full flex-col"
    header-class="!py-2 !px-4 flex items-center justify-between"
    body-class="min-h-0 flex-auto">
    <template #header>
      <div>
        <el-checkbox v-model="checkedAll" :indeterminate="checkedIndeterminate" @change="onCheckAll">
          全选 / 不选
        </el-checkbox>
        <el-checkbox v-model="expandAll" @change="onExpandAll">展开 / 折叠</el-checkbox>
      </div>
      <div>
        <el-input v-model="searchValue" clearable placeholder="搜索" />
      </div>
    </template>
    <div ref="rootRef" class="size-full">
      <el-scrollbar>
        <ElTreeV2
          ref="treeRef"
          :height="height"
          :data="treeData"
          :check-on-click-leaf="false"
          :highlight-current="true"
          :show-checkbox="props.showCheckbox"
          :check-strictly="props.checkStrictly"
          :default-checked-keys="checkedKeys"
          :props="props.props"
          @check="onCheck" />
      </el-scrollbar>
    </div>
  </el-card>
</template>
