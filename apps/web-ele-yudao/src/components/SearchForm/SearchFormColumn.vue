<script lang="ts" setup>
import type { FormColumn } from './types'

import { getRangePickerDefaultProps } from '#/utils'

const { column } = defineProps<{ column: FormColumn }>()
const modelValue = defineModel<any>()

const dateRangePickerProps = getRangePickerDefaultProps()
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
  <template v-if="column.type === 'DatePicker'">
    <el-date-picker v-model="modelValue" clearable :type="column.props?.type || 'date'" v-bind="dateRangePickerProps" />
  </template>
</template>
