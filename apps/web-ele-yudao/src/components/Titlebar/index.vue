<script setup lang="ts">
import type { InsetType } from '#/utils'

interface Props {
  title?: string
  description?: string
  padding?: InsetType
}

defineProps<Props>()
</script>
<template>
  <template v-if="description || title || $slots.description || $slots.title || $slots.extra">
    <div class="title-container">
      <div class="title-content">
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

      <div v-if="$slots.extra" class="title-extra">
        <slot name="extra"></slot>
      </div>
    </div>
  </template>
</template>
<style lang="scss" scoped>
.title-container {
  display: flex;
  gap: 16px;
  align-items: center;

  .title-content {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding-left: 12px;

    &::before {
      position: absolute;
      top: 0;
      left: 0;
      width: 3px;
      height: 100%;
      max-height: 55px;
      content: '';
      background-color: var(--el-color-primary);
    }
  }
}
</style>
