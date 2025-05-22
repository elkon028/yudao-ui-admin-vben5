<script lang="ts" setup>
import type { FormColumn } from './types'

import dayjs from 'dayjs'

import { $t } from '#/locales'

const { column } = defineProps<{ column: FormColumn }>()
const modelValue = defineModel<any>()

const shortcuts = [
  {
    text: $t('utils.rangePicker.today'),
    value: () => {
      return [dayjs().startOf('day'), dayjs().endOf('day')]
    },
  },
  {
    text: $t('utils.rangePicker.yesterday'),
    value: () => {
      return [dayjs().subtract(1, 'day').startOf('day'), dayjs().subtract(1, 'day').endOf('day')]
    },
  },
  {
    text: $t('utils.rangePicker.last7Days'),
    value: () => {
      return [dayjs().subtract(7, 'day').startOf('day'), dayjs().endOf('day')]
    },
  },
  {
    text: $t('utils.rangePicker.last30Days'),
    value: () => {
      return [dayjs().subtract(30, 'day').startOf('day'), dayjs().endOf('day')]
    },
  },
  {
    text: $t('utils.rangePicker.thisWeek'),
    value: () => {
      return [dayjs().startOf('week'), dayjs().endOf('day')]
    },
  },
  {
    text: $t('utils.rangePicker.lastWeek'),
    value: () => {
      return [dayjs().subtract(1, 'week').startOf('day'), dayjs().endOf('day')]
    },
  },
  {
    text: $t('utils.rangePicker.thisMonth'),
    value: () => {
      return [dayjs().startOf('month'), dayjs().endOf('day')]
    },
  },
]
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
    <el-date-picker
      v-model="modelValue"
      clearable
      :type="column.props?.type || 'date'"
      :shortcuts="shortcuts"
      placeholder="选择日期"
      start-placeholder="开始日期"
      end-placeholder="结束日期" />
  </template>
</template>
