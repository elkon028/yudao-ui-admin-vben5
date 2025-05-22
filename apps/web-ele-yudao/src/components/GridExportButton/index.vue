<script setup lang="ts">
import { downloadFileFromBlobPart } from '#/utils'

interface GridExportButtonProps {
  api: (params: Recordable) => Promise<any>
  code?: string | string[]
  fileName: string
  params: Recordable
}

const { api, code, fileName, params } = defineProps<GridExportButtonProps>()

const loading = ref(false)

async function handleExport() {
  try {
    loading.value = true
    const data = await api(params)
    downloadFileFromBlobPart({ fileName, source: data })
  } finally {
    loading.value = false
  }
}
</script>
<template>
  <ElButton circle :loading="loading" v-access:code="code" @click="handleExport">
    <Icon icon="ep:download" />
  </ElButton>
</template>
