<script lang="ts" setup>
import { useElementPlusDesignTokens } from '@vben/hooks'

import { ElConfigProvider } from 'element-plus'

import { elementLocale } from '#/locales'

import '#/styles/index.scss'

defineOptions({ name: 'App' })

useElementPlusDesignTokens()
</script>

<template>
  <ElConfigProvider :locale="elementLocale">
    <RouterView />
  </ElConfigProvider>
</template>
