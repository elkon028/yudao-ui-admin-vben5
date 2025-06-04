<script lang="ts" setup>
import type { FormColumn } from './types'

import { getDatePickerProps, isFunction } from '#/utils'

const { column } = defineProps<{ column: FormColumn }>()
const modelValue = defineModel<any>()
const columnOptions = ref<FormColumn['options']>([])
const datePickerProps = computed(() => getDatePickerProps(column.props?.type))

if (column.type === 'ApiSelect' && isFunction(column.attrs?.api)) {
  column.attrs?.api().then((data: FormColumn['options']) => {
    columnOptions.value = data
    if (column.attrs?.autoSelect === 'first' && data && data[0]) {
      modelValue.value = data[0].value
    }
  })
} else if (column.type === 'Select' && isFunction(column.attrs?.api)) {
  column.remote = true
}

const remoteMethod = async (query: string) => {
  if (column.remote) {
    columnOptions.value = query ? await column.attrs?.api?.(query) : []
  }
}
</script>
<template>
  <template v-if="column.type === 'Input'">
    <el-input v-model="modelValue" clearable :placeholder="column.placeholder || `模糊搜索${column.label}`" />
  </template>
  <template v-if="column.type === 'Select'">
    <el-select
      v-model="modelValue"
      clearable
      :placeholder="column.placeholder"
      :remote="column.remote"
      :filterable="column.remote"
      :remote-method="remoteMethod">
      <el-option
        v-for="item in column.remote ? columnOptions : column.options"
        :key="item.value"
        :label="item.label"
        :value="item.value" />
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
