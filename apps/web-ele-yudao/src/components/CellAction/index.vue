<script lang="ts" setup>
import type { VxeGlobalRendererHandles } from '#/adapter/vxe-table'

import { useAccess } from '@vben/access'

import { isBoolean, isFunction, isString } from '#/utils'

interface CellButtonType {
  name: string
  text: string
  icon?: string
  type?: '' | 'danger' | 'default' | 'info' | 'primary' | 'success' | 'text' | 'warning'
  code?: string[]
  hasUpdate?: boolean
  disabled?: ((params: VxeGlobalRendererHandles.RenderTableDefaultParams) => boolean) | boolean
}

interface CellActionProps {
  attrs: any
  params: VxeGlobalRendererHandles.RenderTableDefaultParams
  options?: CellButtonType[]
}

interface CellActionsType {
  base: CellButtonType[]
  expanded: CellButtonType[]
  code: string[]
  disabled: boolean
}
const { options, params, attrs } = defineProps<CellActionProps>()
const { hasAccessByCodes } = useAccess()
const { $grid } = params
const { showCount = 1 } = attrs

const hasVisible = ref(false)

function isDisabled(button: CellButtonType) {
  return isFunction(button.disabled) ? button.disabled(params) : button.disabled || false
}

function visibleChange(visible: boolean) {
  hasVisible.value = visible
}

const buttons = reactive<CellActionsType>({ base: [], expanded: [], code: [], disabled: false })
options?.forEach((item, index) => {
  // 处理默认值 只是为了方便
  if (['change', 'edit'].includes(item.name)) {
    item.type = item.type || 'primary'
    item.icon = item.icon || 'ep:edit'
    item.text = item.text || '编辑'
  } else if (['save', 'update'].includes(item.name)) {
    item.type = item.type || 'primary'
    item.icon = item.icon || 'carbon:save'
    item.text = item.text || '保存'
  } else if (['delete', 'remove'].includes(item.name)) {
    item.type = item.type || 'danger'
    item.icon = item.icon || 'ep:delete'
    item.text = item.text || '删除'
  } else if (['cancel'].includes(item.name)) {
    item.type = item.type || 'default'
    item.icon = item.icon || 'carbon:rotate-counterclockwise-alt'
    item.text = item.text || '取消'
  }

  if (isBoolean(item.hasUpdate) || index < showCount) {
    buttons.base.push(item)
  } else {
    buttons.expanded.push(item)
    if (item.code) {
      if (isString(item.code)) {
        buttons.code.push(item.code)
      } else if (Array.isArray(item.code)) {
        buttons.code.push(...item.code)
      }
    }
  }
})

buttons.disabled = buttons.expanded.every((item) => isDisabled(item))

// 是否有更新
function hasUpdate(button: CellButtonType) {
  return (
    !isBoolean(button.hasUpdate) ||
    (!params.row.id && ['cancel', 'update'].includes(button.name)) || // 新增行
    (button.hasUpdate === $grid?.isEditByRow(params.row) && params.row.id > 0) // 编辑行
  )
}

async function onActionClick(button: CellButtonType) {
  // hasUpdate 参数控制行编辑逻辑
  if (isBoolean(button.hasUpdate)) {
    if (button.name === 'edit') {
      return await $grid?.setEditRow(params.row)
    } else if (button.name === 'cancel') {
      if (params.row.id) {
        await $grid?.clearEdit() // 撤销更新
        return await $grid?.revertData(params.row) // 还原行数据
      } else {
        return await $grid?.remove(params.row)
      }
    }
    $grid?.getRecordset() // vxe bug: 点击按钮后，数据不更新，需要调用一下 getRecordset 方法
  }
  attrs?.click?.(button.name, params.row)
}
</script>
<template>
  <div class="cell-action">
    <template v-for="button in buttons.base" :key="button.name">
      <el-button
        v-if="hasUpdate(button)"
        link
        :type="button.type || 'default'"
        :disabled="isDisabled(button)"
        v-access:code="button.code"
        @click="onActionClick(button)">
        <Icon v-if="button.icon" :icon="button.icon" />
        <span>{{ button.text }}</span>
      </el-button>
    </template>
    <template v-if="buttons.expanded.length > 0">
      <el-dropdown
        v-access:code="buttons.code"
        :disabled="buttons.disabled"
        @command="(button) => onActionClick(button)"
        @visible-change="visibleChange">
        <el-button type="default" link>
          <Icon
            icon="ep:d-arrow-right"
            class="rotate-0 transition-all duration-500"
            :class="{ '!rotate-90': hasVisible }" />
          <span>更多</span>
        </el-button>
        <template #dropdown>
          <el-dropdown-menu>
            <template v-for="button in buttons.expanded" :key="button.name">
              <el-dropdown-item
                :command="button"
                :disabled="isDisabled(button)"
                v-if="hasAccessByCodes(button.code || [])">
                <Icon v-if="button.icon" :icon="button.icon" />
                <span>{{ button.text }}</span>
              </el-dropdown-item>
            </template>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </template>
  </div>
</template>
<style lang="scss" scoped>
.cell-action {
  .el-button {
    font-size: inherit;
  }
}
</style>
