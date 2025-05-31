<script setup lang="ts">
import type { StyleValue } from 'vue'

import { computed } from 'vue'

import { cn } from '@vben/utils'

export interface PageProps {
  title?: string
  description?: string
  contentClass?: string
  autoContentHeight?: boolean
  scroll?: boolean
  titleClass?: string
  footerClass?: string
}

defineOptions({
  name: 'PageLayout',
})

const { autoContentHeight = true, scroll = false } = defineProps<PageProps>()

const CSS_VARIABLE_LAYOUT_CONTENT_HEIGHT = `--vben-content-height`

const rootStyle = computed<StyleValue>(() => {
  if (autoContentHeight) {
    return {
      height: `calc(var(${CSS_VARIABLE_LAYOUT_CONTENT_HEIGHT}))`,
    }
  }
  return {}
})
</script>

<template>
  <div class="page-layout" :style="rootStyle">
    <Titlebar :title="title" :description="description" class="page-layout--title">
      <template v-for="(_, name) in $slots" #[name]="slotProps">
        <template v-if="['title', 'description', 'extra'].includes(name as string)">
          <slot :name="name" v-bind="slotProps"></slot>
        </template>
      </template>
    </Titlebar>
    <div class="page-layout--main">
      <div v-if="$slots.header" class="page-layout--header">
        <slot name="header"></slot>
      </div>
      <div :class="cn('page-layout--content', contentClass)">
        <el-scrollbar v-if="scroll" class="page-layout--content-scroll">
          <slot></slot>
        </el-scrollbar>
        <template v-else>
          <slot></slot>
        </template>
      </div>

      <div v-if="$slots.footer" :class="cn('page-layout--footer bg-card align-center flex px-6 py-4', footerClass)">
        <slot name="footer"></slot>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.page-layout {
  position: relative;
  display: flex;
  flex-direction: column;

  .page-layout--main {
    position: relative;
    display: flex;
    flex: 1;
    flex-direction: column;
    min-height: 0;
    padding: 1rem;

    .page-layout--content {
      position: relative;
      display: flex;
      flex: 1;
      flex-direction: column;
      min-height: 0;
    }
  }
}
</style>
