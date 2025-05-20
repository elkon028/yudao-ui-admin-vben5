<script lang="ts" setup>
import { useAccess } from '@vben/access'

import { isString } from '#/utils'

interface CellActionProps {
  options?: any[]
  attrs: any
  row: any
  column: any
}

interface CellButtonType {
  name: string
  text: string
  icon?: string
  type?: string
  disabled?: boolean
  code?: string | string[]
  hidden?: boolean
}

interface CellActionsType {
  base: CellButtonType[]
  expanded: CellButtonType[]
  expandedCodes: string[]
  expandedDisabled: boolean
}
const props = defineProps<CellActionProps>()
const { hasAccessByCodes } = useAccess()

const actions = computed(() => {
  const length = props.options?.length || 0
  return props.options?.reduce(
    (result: CellActionsType, item: CellButtonType, index: number) => {
      if (item.name === 'edit') {
        item.type = item.type || 'primary'
        item.icon = item.icon || 'ep:edit'
        item.text = item.text || '编辑'
      } else if (item.name === 'delete') {
        item.type = item.type || 'danger'
        item.icon = item.icon || 'ep:delete'
        item.text = item.text || '删除'
      }

      if (!item.hidden) {
        if (length > 2 && index > 0) {
          result.expanded.push(item)
          if (item.code) {
            if (isString(item.code)) {
              result.expandedCodes.push(item.code)
            } else if (Array.isArray(item.code)) {
              result.expandedCodes.push(...item.code)
            }
          }
        } else {
          result.base.push(item)
        }
        result.expandedDisabled = result.expanded.every((item) => item.disabled)
      }
      return result
    },
    { base: [], expanded: [], expandedCodes: [], expandedDisabled: false } as CellActionsType,
  )
})

function onClick(button: CellButtonType) {
  props.attrs?.click?.(button.name, props.row, props.column)
}
</script>
<template>
  <div>
    <template v-for="button in actions.base" :key="button.name">
      <el-button
        link
        :type="button.type || 'default'"
        :disabled="button.disabled"
        v-access:code="button.code"
        @click="onClick(button)">
        <Icon v-if="button.icon" :icon="button.icon" />
        <span>{{ button.text }}</span>
      </el-button>
    </template>
    <template v-if="actions.expanded.length > 0">
      <el-dropdown
        v-access:code="actions.expandedCodes"
        :disabled="actions.expandedDisabled"
        @command="(button) => onClick(button)">
        <el-button type="default" link>
          <Icon icon="ep:d-arrow-right" />
          <span>更多</span>
        </el-button>
        <template #dropdown>
          <el-dropdown-menu>
            <template v-for="button in actions.expanded" :key="button.name">
              <el-dropdown-item :command="button" :disabled="button.disabled" v-if="hasAccessByCodes(button.code)">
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
