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
    <div
      v-if="description || $slots.description || title || $slots.title || $slots.extra"
      :class="cn('bg-card border-border relative flex items-end border-b px-6 py-4', titleClass)">
      <div class="flex-auto">
        <slot name="title">
          <div v-if="title" class="mb-2 flex text-lg font-semibold">
            {{ title }}
          </div>
        </slot>

        <slot name="description">
          <p v-if="description" class="text-muted-foreground">
            {{ description }}
          </p>
        </slot>
      </div>

      <div v-if="$slots.extra">
        <slot name="extra"></slot>
      </div>
    </div>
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
</template>

<style lang="scss" scoped>
.page-layout {
  position: relative;
  display: flex;
  flex-direction: column;
  padding: 1rem;

  .page-layout--content {
    flex: 1;
    min-height: 0;
  }
}
</style>
