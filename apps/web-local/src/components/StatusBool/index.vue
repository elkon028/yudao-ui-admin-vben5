<script setup lang="ts">
// eslint-disable-next-line vue/require-valid-default-prop
const { status = true, text = ['成功', '失败'] } = defineProps<{ status?: boolean; text?: string[] }>()
</script>

<template>
  <ElTag :type="status ? 'primary' : 'danger'">
    <template v-if="!$slots.default">
      {{ status ? text[0] : text[1] }}
    </template>
    <slot></slot>
  </ElTag>
</template>
