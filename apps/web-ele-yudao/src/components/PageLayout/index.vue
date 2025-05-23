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
      v-if="description || title || $slots.description || $slots.title || $slots.extra"
      :class="cn('page-layout--title bg-card border-border relative flex items-end gap-4 border-b p-4', titleClass)">
      <div class="page-layout--title-blockquote flex-auto">
        <slot name="title">
          <div v-if="title" class="flex text-base font-semibold">
            {{ title }}
          </div>
        </slot>

        <slot name="description">
          <p v-if="description" class="text-muted-foreground text-sm">
            {{ description }}
          </p>
        </slot>
      </div>

      <div v-if="$slots.extra" class="page-layout--title-extra">
        <slot name="extra"></slot>
      </div>
    </div>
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

  .page-layout--title-blockquote {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding-left: 12px;

    &::before {
      position: absolute;
      top: 0;
      left: 0;
      width: 4px;
      height: 100%;
      max-height: 55px;
      content: '';
      background-color: var(--el-color-primary);
    }
  }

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
