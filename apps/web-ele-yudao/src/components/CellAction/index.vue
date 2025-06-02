<script lang="ts" setup>
import type { VxeGlobalRendererHandles } from '#/adapter/vxe-table'

import { useAccess } from '@vben/access'

import { isBoolean, isFunction, isString } from '#/utils'

interface CellButtonType {
  code: string
  text: string
  icon?: string
  type?: '' | 'danger' | 'default' | 'info' | 'primary' | 'success' | 'text' | 'warning'
  access?: string[]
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
  access: string[]
  disabled: boolean
}
const { options, params, attrs } = defineProps<CellActionProps>()
const { hasAccessByCodes } = useAccess()
const { $grid } = params
const { showCount = 2 } = attrs

const hasVisible = ref(false)

function isDisabled(button: CellButtonType) {
  return isFunction(button.disabled) ? button.disabled(params) : button.disabled || false
}

function visibleChange(visible: boolean) {
  hasVisible.value = visible
}

const length = options?.length || 0
const buttons = reactive<CellActionsType>({ base: [], expanded: [], access: [], disabled: false })
options?.forEach((item, index) => {
  // 处理默认值 只是为了方便
  if (['change', 'edit'].includes(item.code)) {
    item.type = item.type || 'primary'
    item.icon = item.icon || 'ep:edit'
    item.text = item.text || '编辑'
  } else if (['save', 'update'].includes(item.code)) {
    item.type = item.type || 'primary'
    item.icon = item.icon || 'carbon:save'
    item.text = item.text || '保存'
  } else if (['delete', 'remove'].includes(item.code)) {
    item.type = item.type || 'danger'
    item.icon = item.icon || 'ep:delete'
    item.text = item.text || '删除'
  } else if (['cancel'].includes(item.code)) {
    item.type = item.type || 'default'
    item.icon = item.icon || 'carbon:rotate-counterclockwise-alt'
    item.text = item.text || '取消'
  } else if (['detail'].includes(item.code)) {
    item.type = item.type || 'default'
    item.icon = item.icon || 'carbon:document-view'
    item.text = item.text || '详情'
  }

  if (isBoolean(item.hasUpdate) || index < (length > showCount ? showCount - 1 : showCount)) {
    buttons.base.push(item)
  } else {
    buttons.expanded.push(item)
    if (item.access) {
      if (isString(item.access)) {
        buttons.access.push(item.access)
      } else if (Array.isArray(item.access)) {
        buttons.access.push(...item.access)
      }
    }
  }
})

buttons.disabled = buttons.expanded.every((item) => isDisabled(item))

// 是否有更新
function hasUpdate(button: CellButtonType) {
  return (
    !isBoolean(button.hasUpdate) ||
    (!params.row.id && ['cancel', 'update'].includes(button.code)) || // 新增行
    (button.hasUpdate === $grid?.isEditByRow(params.row) && params.row.id > 0) // 编辑行
  )
}

async function onActionClick(button: CellButtonType) {
  // hasUpdate 参数控制行编辑逻辑
  if (isBoolean(button.hasUpdate)) {
    if (button.code === 'edit') {
      return await $grid?.setEditRow(params.row)
    } else if (button.code === 'cancel') {
      if (params.row.id) {
        await $grid?.clearEdit() // 撤销更新
        return await $grid?.revertData(params.row) // 还原行数据
      } else {
        return await $grid?.remove(params.row)
      }
    }
    $grid?.getRecordset() // vxe bug: 点击按钮后，数据不更新，需要调用一下 getRecordset 方法
  }
  attrs?.click?.(button.code, params.row)
}
</script>
<template>
  <div class="cell-action">
    <template v-for="(button, index) in buttons.base" :key="index">
      <el-button
        v-if="hasUpdate(button)"
        link
        :type="button.type || 'default'"
        :disabled="isDisabled(button)"
        v-access:code="button.access"
        @click="onActionClick(button)">
        <Icon v-if="button.icon" :icon="button.icon" />
        <span>{{ button.text }}</span>
      </el-button>
    </template>
    <template v-if="buttons.expanded.length > 0">
      <el-dropdown
        v-access:code="buttons.access"
        trigger="click"
        :disabled="buttons.disabled"
        @command="(button) => onActionClick(button)"
        @visible-change="visibleChange">
        <el-button type="default" link :disabled="buttons.disabled">
          <Icon
            icon="ep:d-arrow-right"
            class="rotate-0 transition-all duration-500"
            :class="{ '!rotate-90': hasVisible }" />
          <span>更多</span>
        </el-button>
        <template #dropdown>
          <el-dropdown-menu>
            <template v-for="(button, index) in buttons.expanded" :key="index">
              <el-dropdown-item
                :command="button"
                :disabled="isDisabled(button)"
                v-if="hasAccessByCodes(button.access || [''])">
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
  .el-dropdown,
  .el-button {
    font-size: inherit;
  }
}
</style>
