<script setup lang="ts">
const {
  pager = {
    limit: 20,
    page: 1,
    pages: 0,
    total: 0,
  },
} = defineProps<{ pager: KeyValue }>()

const emit = defineEmits(['change', 'size-change'])
</script>

<template>
  <el-pagination
    :current-page="pager.page"
    :page-count="pager.pages"
    :page-size="pager.limit"
    :total="pager.total"
    background
    layout="prev, pager, next, total"
    @update:current-page="emit('change', $event)"
    @update:page-size="emit('size-change', $event)" />
</template>
