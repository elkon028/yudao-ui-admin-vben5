<script lang="ts" setup>
import { useElementPlusDesignTokens } from '@vben/hooks'

import { ElConfigProvider } from 'element-plus'

import { elementLocale } from '#/locales'
import { useDictStore } from '#/store'

import '#/styles/index.scss'

defineOptions({ name: 'App' })

useElementPlusDesignTokens()

const dictStore = useDictStore()
dictStore.setDictMap()
</script>

<template>
  <ElConfigProvider :locale="elementLocale">
    <RouterView />
  </ElConfigProvider>
</template>
