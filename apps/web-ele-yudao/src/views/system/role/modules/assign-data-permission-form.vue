<script lang="ts" setup>
import type { TreeInstance } from 'element-plus'

import type { SystemDept, SystemRole } from '#/api'

import { ref } from 'vue'

import { useVbenModal } from '@vben/common-ui'

import { useVbenForm } from '#/adapter/form'
import { SystemDeptApi, SystemPermissionApi, SystemRoleApi } from '#/api'
import { $t } from '#/locales'
import { arrayToTree, SystemDataScopeEnum } from '#/utils'

import { useAssignDataPermissionFormSchema } from '../data'

const emit = defineEmits(['success'])
const message = useMessage()
const deptTree = ref<SystemDept.Dept[]>([]) // 部门树

const treeRef = ref<TreeInstance>()
const isExpanded = ref(true) // 展开状态
const isCheckStrictly = ref(true) // 父子联动状态
const expandedKeys = ref<number[]>([]) // 展开的节点
const nodeIds = ref<number[]>([]) // 全部节点 ID
const formValues = ref<Partial<SystemRole.Role>>({ dataScopeDeptIds: [] }) // 表单值

const checkedAll = computed(() => {
  const result = {
    checked:
      formValues.value.dataScopeDeptIds!.length > 0 &&
      nodeIds.value.length === formValues.value.dataScopeDeptIds!.length,
    indeterminate:
      formValues.value.dataScopeDeptIds!.length > 0 &&
      nodeIds.value.length !== formValues.value.dataScopeDeptIds!.length,
  }

  return result
})

const [Form, FormApi] = useVbenForm({
  commonConfig: {
    componentProps: {
      clearable: true,
    },
    labelWidth: 80,
  },
  layout: 'horizontal',
  schema: useAssignDataPermissionFormSchema(),
  showDefaultActions: false,
})

const [Modal, ModalApi] = useVbenModal({
  draggable: true,
  async onConfirm() {
    FormApi.setFieldValue('dataScopeDeptIds', formValues.value.dataScopeDeptIds)
    const { valid } = await FormApi.validate()
    if (!valid) return
    ModalApi.lock()
    formValues.value = await FormApi.getValues()
    try {
      await SystemPermissionApi.assignRoleDataScope({
        roleId: formValues.value.id!,
        dataScope: formValues.value.dataScope!,
        dataScopeDeptIds:
          formValues.value.dataScope! === SystemDataScopeEnum.DEPT_CUSTOM ? formValues.value.dataScopeDeptIds! : [],
      })
      await ModalApi.close()
      emit('success')
      message.success($t('ui.actionMessage.operationSuccess'))
    } finally {
      ModalApi.unlock()
    }
  },
  async onOpenChange(isOpen: boolean) {
    if (!isOpen) return
    formValues.value = ModalApi.getData<SystemRole.Role>()
    if (!formValues.value.id) return
    ModalApi.lock()
    try {
      formValues.value = await SystemRoleApi.getRole(formValues.value.id)
      await FormApi.setValues(formValues.value)
      // 加载部门列表
      await loadDeptTree()
      toggleExpandAll()
    } finally {
      ModalApi.unlock()
    }
  },
})

/** 加载部门树 */
async function loadDeptTree() {
  nodeIds.value = []
  const data = await SystemDeptApi.getDeptList()
  deptTree.value = arrayToTree(data, (node) => {
    nodeIds.value.push(node.id)
  }) as SystemDept.Dept[]
}

/** 全选/全不选 */
function toggleSelectAll() {
  checkedAll.value.checked
    ? (formValues.value.dataScopeDeptIds = [])
    : (formValues.value.dataScopeDeptIds = toValue(nodeIds))
}

/** 展开/折叠所有节点 */
function toggleExpandAll() {
  expandedKeys.value = isExpanded.value ? toValue(nodeIds) : []
}
</script>

<template>
  <Modal title="数据权限" class="w-[40%]">
    <Form class="mr-4">
      <template #dataScopeDeptIds>
        <div class="border-border h-[260px] w-full rounded-[var(--el-border-radius-base)] border p-2">
          <el-scrollbar>
            <el-tree
              ref="treeRef"
              node-key="id"
              show-checkbox
              :data="deptTree"
              :default-expand-all="isExpanded"
              :default-checked-keys="formValues.dataScopeDeptIds"
              :props="{ label: 'name' }"
              :auto-check-parent="false"
              :check-strictly="!isCheckStrictly" />
          </el-scrollbar>
        </div>
      </template>
    </Form>
    <template #prepend-footer>
      <div v-if="formValues.dataScope === SystemDataScopeEnum.DEPT_CUSTOM" class="flex flex-auto items-center">
        <ElCheckbox :checked="checkedAll.checked" :indeterminate="checkedAll.indeterminate" @change="toggleSelectAll">
          全选
        </ElCheckbox>
        <ElCheckbox v-model="isExpanded" @change="toggleExpandAll"> 全部展开 </ElCheckbox>
        <ElCheckbox v-model="isCheckStrictly"> 父子联动 </ElCheckbox>
      </div>
    </template>
  </Modal>
</template>
