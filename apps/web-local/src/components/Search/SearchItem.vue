<script setup lang="ts">
import { addUnit } from '#/utils'

interface Props {
  gap?: number
  label?: string
  span?: number
  labelWidth?: number | string
}

defineOptions({
  name: 'SearchItem',
})

const { label = '', gap = 3, span = 1, labelWidth = 0 } = defineProps<Props>()
const formContext = inject('formContext', { labelWidth: 56, cols: 3 })

const labelStyle = computed(() => {
  const width = labelWidth || formContext.labelWidth
  return { width: addUnit(width) }
})

const rootClass = computed(() => {
  return `col-span-${Math.min(formContext.cols, span)}`
})
</script>
<template>
  <div :class="rootClass" class="search-field-item">
    <el-text :style="labelStyle" class="label" type="info">{{ label }}</el-text>
    <div :class="`gap-${gap}`" class="inner">
      <slot></slot>
    </div>
  </div>
</template>
<style lang="scss" scoped>
.search-field-item {
  display: flex;
  gap: 8px;
  align-items: center;

  .label {
    text-align: right;
  }

  .inner {
    display: flex;
    flex: 1;
    align-items: center;
    min-width: 0;

    ::v-deep() {
      .el-date-editor {
        width: 100%;
      }
    }
  }
}
</style>
