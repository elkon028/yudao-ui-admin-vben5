<script lang="ts" setup>
import { useAccess } from '@vben/access'

interface CellSwitchProps {
  attrs: any
  row: any
  column: any
}
const { row, column, attrs } = defineProps<CellSwitchProps>()
const { hasAccessByCodes } = useAccess()

const loading = ref(false)

const beforeChange = async () => {
  try {
    loading.value = true
    const result = await attrs?.beforeChange?.(Math.abs(row[column.field] - 1), row)
    return result
  } finally {
    loading.value = false
  }
}
</script>
<template>
  <el-switch
    v-model="row[column.field]"
    :active-value="0"
    :inactive-value="1"
    :loading="loading"
    :disabled="!hasAccessByCodes(attrs?.access || [''])"
    :before-change="beforeChange" />
</template>
