<script setup lang="ts">
import { IconifyIcon } from '@vben/icons'

defineOptions({
  name: 'Icon',
  inheritAttrs: false,
})
const attrs = useAttrs()
</script>
<template>
  <!-- @vue-ignore -->
  <IconifyIcon v-bind="attrs" />
</template>
