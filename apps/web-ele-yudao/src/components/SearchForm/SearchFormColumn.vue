<script lang="ts" setup>
import type { FormColumn } from './types'

import { getDatePickerProps, isFunction } from '#/utils'

const { column } = defineProps<{ column: FormColumn }>()
const modelValue = defineModel<any>()
const columnOptions = ref<FormColumn['options']>([])
const datePickerProps = computed(() => getDatePickerProps(column.props?.type))

if (column.type === 'ApiSelect' && isFunction(column.props?.api)) {
  column.props?.api().then((data: FormColumn['options']) => {
    columnOptions.value = data
    if (column.props?.autoSelect === 'first' && data && data[0]) {
      modelValue.value = data[0].value
    }
  })
}
</script>
<template>
  <template v-if="column.type === 'Input'">
    <el-input v-model="modelValue" clearable :placeholder="column.placeholder || `模糊搜索${column.label}`" />
  </template>
  <template v-if="column.type === 'Select'">
    <el-select v-model="modelValue" clearable :placeholder="column.placeholder">
      <el-option v-for="item in column.options" :key="item.value" :label="item.label" :value="item.value" />
    </el-select>
  </template>
  <template v-if="column.type === 'ApiSelect'">
    <el-select v-model="modelValue" clearable :placeholder="column.placeholder">
      <el-option v-for="item in columnOptions" :key="item.value" :label="item.label" :value="item.value" />
    </el-select>
  </template>
  <template v-if="column.type === 'DatePicker'">
    <el-date-picker
      v-model="modelValue"
      clearable
      :type="column.props?.type || 'date'"
      v-bind="datePickerProps"
      class="!w-full" />
  </template>
</template>
