<script lang="ts" setup>
import { ElConfigProvider } from 'element-plus'

import { useComponentProvider, useElementPlusDesignTokens, useSocketIo } from '#/hooks'
import { elementLocale } from '#/locales'

defineOptions({ name: 'App' })

useComponentProvider()
useElementPlusDesignTokens()

useSocketIo()

const config = {
  message: {
    grouping: true, // 合并内容相同的消息
  },
}
</script>

<template>
  <ElConfigProvider :locale="elementLocale" :message="config.message">
    <RouterView />
  </ElConfigProvider>
</template>
