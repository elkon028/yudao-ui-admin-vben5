<script lang="ts" setup>
import type { VxeGlobalRendererHandles } from '#/adapter/vxe-table'

import { useAccess } from '@vben/access'

import { isFunction, isString } from '#/utils'

interface CellButtonType {
  name: string
  text: string
  icon?: string
  type?: '' | 'danger' | 'default' | 'info' | 'primary' | 'success' | 'text' | 'warning'
  code?: string[]
  disabled?: ((params: VxeGlobalRendererHandles.RenderTableDefaultParams) => boolean) | boolean
  hidden?: ((params: VxeGlobalRendererHandles.RenderTableDefaultParams) => boolean) | boolean
}

interface CellActionProps {
  attrs: any
  params: VxeGlobalRendererHandles.RenderTableDefaultParams
  options?: ((params: VxeGlobalRendererHandles.RenderTableDefaultParams) => CellButtonType[]) | CellButtonType[]
}

interface CellActionsType {
  base: CellButtonType[]
  expanded: CellButtonType[]
  code: string[]
  disabled: boolean
}

const { options, params, attrs } = defineProps<CellActionProps>()
const { hasAccessByCodes } = useAccess()

const hasVisible = ref(false)

const isHidden = (button: CellButtonType) => {
  return isFunction(button.hidden) ? button.hidden(params) : button.hidden || false
}

const isDisabled = (button: CellButtonType) => {
  return isFunction(button.disabled) ? button.disabled(params) : button.disabled || false
}

function visibleChange(visible: boolean) {
  hasVisible.value = visible
}

function onClick(button: CellButtonType) {
  attrs?.click?.(button.name, params.row)
}

const buttons = reactive<CellActionsType>({ base: [], expanded: [], code: [], disabled: false })
const items = isFunction(options) ? options(params) : options
const length = items?.length || 0
items?.forEach((item, index) => {
  if (item.name === 'edit') {
    item.type = item.type || 'primary'
    item.icon = item.icon || 'ep:edit'
    item.text = item.text || '编辑'
  } else if (item.name === 'delete') {
    item.type = item.type || 'danger'
    item.icon = item.icon || 'ep:delete'
    item.text = item.text || '删除'
  }

  if (!isHidden(item)) {
    if (length > 2 && index > 0) {
      buttons.expanded.push(item)
      if (item.code) {
        if (isString(item.code)) {
          buttons.code.push(item.code)
        } else if (Array.isArray(item.code)) {
          buttons.code.push(...item.code)
        }
      }
    } else {
      buttons.base.push(item)
    }
  }
})
buttons.disabled = buttons.expanded.every((item) => isDisabled(item))
</script>
<template>
  <div class="cell-action">
    <template v-for="button in buttons.base" :key="button.name">
      <el-button
        link
        :type="button.type || 'default'"
        :disabled="isDisabled(button)"
        v-access:code="button.code"
        @click="onClick(button)">
        <Icon v-if="button.icon" :icon="button.icon" />
        <span>{{ button.text }}</span>
      </el-button>
    </template>
    <template v-if="buttons.expanded.length > 0">
      <el-dropdown
        v-access:code="buttons.code"
        :disabled="buttons.disabled"
        @command="(button) => onClick(button)"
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
                v-if="hasAccessByCodes(button.code || []) && !isHidden(button)">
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
