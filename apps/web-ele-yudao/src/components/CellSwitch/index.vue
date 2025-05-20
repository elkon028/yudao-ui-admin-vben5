<script lang="ts" setup>
import { useAccess } from '@vben/access'

interface CellSwitchProps {
  attrs: any
  row: any
  column: any
}

const { row, column, attrs } = defineProps<CellSwitchProps>()
const emit = defineEmits(['update:modelValue'])
const { hasAccessByCodes } = useAccess()

const loading = ref(false)

const beforeChange = async () => {
  try {
    loading.value = true
    const result = await attrs?.beforeChange?.(row[column.field], row)
    loading.value = false
    emit('update:modelValue', result)
    return !!result
  } catch {
    return false
  }
}
</script>
<template>
  <el-switch
    :model-value="row[column.field]"
    :active-value="0"
    :inactive-value="1"
    :loading="loading"
    :disabled="!hasAccessByCodes(['system:user:update'])"
    :before-change="beforeChange" />
</template>
