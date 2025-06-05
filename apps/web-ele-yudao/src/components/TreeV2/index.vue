<script setup lang="ts">
import type { TreeData, TreeInfoType, TreeKey, TreeNodeData, TreeProps } from './types'

import { ElTreeV2 } from 'element-plus'

import { arrayToTree, BFTraverse } from '#/utils'

const props = withDefaults(defineProps<TreeProps>(), {
  data: () => [],
  modelValue: () => [],
  props: () => ({ value: 'id', label: 'name', children: 'children', disabled: 'disabled' }),
  leafed: true,
  transform: true,
  showCheckbox: false,
  strictly: true,
})

const emit = defineEmits([
  'update:modelValue',
  'update:keys',
  'update:nodes',
  'update:halfKeys',
  'update:halfNodes',
  'nodeClick',
])

const isReady = ref(false)

const expandAll = ref<boolean>(true)

const checkedKeys = ref<TreeKey[]>([])
const halfCheckedKeys = ref<TreeKey[]>([])
const currentNodeKey = ref<TreeKey>()

const searchValue = ref('')
const rootRef = ref<HTMLElement>()
const treeRef = ref<InstanceType<typeof ElTreeV2>>()
const treeData = ref<TreeData>([])
const itemData = ref<TreeData>([])

const { height } = useElementSize(rootRef)

const checkedAll = ref(false)
const checkedIndeterminate = ref(false)

function useCheckedKeys() {
  checkedKeys.value = itemData.value.reduce((result: TreeKey[], cur) => {
    if (Array.isArray(props.modelValue) && props.modelValue.includes(cur[props.props.value])) {
      if (cur.isLeaf && props.strictly) {
        result.push(cur[props.props.value])
      } else if (!props.strictly) {
        result.push(cur[props.props.value])
      }
    }
    return result
  }, [])
  // 显式的设置 checkedKeys
  treeRef.value?.setCheckedKeys(checkedKeys.value)
}

function useCheckedAll() {
  checkedAll.value = checkedKeys.value.length > 0 && checkedKeys.value.length === itemData.value.length
  checkedIndeterminate.value = (treeRef.value?.getHalfCheckedKeys() || []).length > 0
}

function onCheckAll() {
  halfCheckedKeys.value = []
  checkedKeys.value = checkedAll.value
    ? itemData.value.reduce((result: TreeKey[], cur) => {
        if (cur.isLeaf && !props.strictly) {
          result.push(cur[props.props.value])
        } else if (props.strictly) {
          result.push(cur[props.props.value])
        }
        return result
      }, [])
    : []

  treeRef.value?.setCheckedKeys(checkedKeys.value)
  useSubmit()
}

function onExpandAll() {
  if (expandAll.value) {
    treeRef.value?.setExpandedKeys(itemData.value.map((item) => item[props.props.value]))
  } else {
    treeRef.value?.setExpandedKeys([])
  }
}

function onCheck(_data: TreeNodeData, info: TreeInfoType) {
  checkedKeys.value = info.checkedKeys
  halfCheckedKeys.value = info.halfCheckedKeys
  useCheckedAll()
  useSubmit()
}

function currentChange(data: TreeNodeData) {
  if (!props.showCheckbox) {
    emit('update:modelValue', data[props.props.value])
    emit('nodeClick', data)
  }
}

function useSubmit() {
  if (props.showCheckbox) {
    if (props.leafed) {
      emit('update:modelValue', checkedKeys.value)
    } else {
      emit('update:modelValue', [...checkedKeys.value, ...halfCheckedKeys.value])
    }
  }
}

const filterMethod = (query: string, _data: TreeNodeData, node: TreeNodeData) =>
  node.label.toLowerCase().includes(query.toLowerCase())

watch(
  () => searchValue.value,
  () => {
    treeRef.value!.filter?.(searchValue.value)
  },
)

watch(
  () => [
    treeRef.value,
    expandAll.value,
    props.modelValue,
    props.data,
    props.transform,
    props.strictly,
    props.showCheckbox,
  ],
  () => {
    if (treeRef.value) {
      // 如果数据未转换，则转换为树结构，避免重复转换
      if (props.data && props.data.length > 0 && itemData.value.length === 0) {
        if (props.transform) {
          treeData.value = arrayToTree(props.data, (current) => {
            itemData.value.push(current)
          })
        } else {
          treeData.value = props.data
          BFTraverse(treeData.value, (current) => {
            itemData.value.push(current)
          })
          // 传入的树形结构数据可能没有 isLeaf 属性，需要补充
          itemData.value.forEach((node) => {
            node.isLeaf = !(node.children && node.children.length > 0)
          })
        }

        // 数据量大时，可提高性能
        treeRef.value.setData(treeData.value)
        isReady.value = true
      }

      if (props.showCheckbox) {
        useCheckedKeys()
      } else {
        // 适用于单选
        currentNodeKey.value = props.modelValue as TreeKey
        checkedKeys.value = []
        halfCheckedKeys.value = []
      }

      if (expandAll.value) {
        treeRef.value?.setExpandedKeys(itemData.value.map((item) => item[props.props.value]))
      } else {
        treeRef.value?.setExpandedKeys([])
      }
    }
  },
)
</script>
<template>
  <el-card
    class="size-full"
    header-class="!py-2 !px-4 flex items-center gap-4"
    footer-class="!py-2 !px-4 flex items-center gap-4">
    <template #header>
      <div v-if="props.showCheckbox" class="flex items-center gap-4">
        <el-checkbox class="!m-0" v-model="checkedAll" :indeterminate="checkedIndeterminate" @change="onCheckAll">
          全选
        </el-checkbox>
        <el-checkbox v-model="expandAll" @change="onExpandAll">展开</el-checkbox>
      </div>
      <div class="flex-auto"><slot name="header"></slot></div>
      <div>
        <el-input v-model="searchValue" clearable placeholder="搜索" />
      </div>
    </template>
    <template v-if="$slots.footer" #footer>
      <slot name="footer"></slot>
    </template>
    <div ref="rootRef" class="relative size-full">
      <ElTreeV2
        ref="treeRef"
        id="x-tree-v2"
        :height="height"
        :check-on-click-leaf="false"
        :highlight-current="!props.showCheckbox"
        :show-checkbox="props.showCheckbox"
        :current-node-key="currentNodeKey"
        :check-strictly="!props.strictly"
        :props="props.props"
        :filter-method="filterMethod"
        @current-change="currentChange"
        @check="onCheck">
        <template v-if="$slots.default" #default="slotProps">
          <slot name="default" v-bind="slotProps"></slot>
        </template>
      </ElTreeV2>
      <el-backtop v-if="isReady" :right="20" :bottom="5" class="!absolute" target="#x-tree-v2 .el-tree-virtual-list" />
    </div>
  </el-card>
</template>
