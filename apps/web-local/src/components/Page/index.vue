<script setup lang="ts">
interface Props {
  grow?: boolean
  divider?: boolean
  title?: string
  desc?: string
}

defineOptions({
  name: 'Page',
})

const { desc = '', divider = false, grow = false, title = '' } = defineProps<Props>()
</script>

<template>
  <div :class="{ divider }" class="page-layout">
    <div v-if="$slots.search" class="page-layout--search">
      <slot name="search"></slot>
    </div>
    <div class="page-layout--header">
      <div v-if="$slots.desc || $slots.title || desc || title" class="page-layout--attrs">
        <div v-if="title" class="page-layout--title">
          {{ title }}
          <slot name="title"></slot>
        </div>
        <p class="page-layout--desc">
          {{ desc }}
          <slot name="desc"></slot>
        </p>
      </div>
      <template v-if="$slots.header">
        <slot name="header"></slot>
      </template>
    </div>
    <div :class="{ grow }" class="page-layout--content">
      <slot></slot>
    </div>
    <div v-if="$slots.footer" class="page-layout--footer">
      <slot name="footer"></slot>
    </div>
    <el-backtop :bottom="25" :right="30" target=".page-layout" />
  </div>
</template>
<style lang="scss" scoped>
.page-layout {
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: 16px;
  overflow-y: auto;
  font-size: var(--el-font-size-base);

  &.divider {
    .page-layout--header {
      border-bottom: 1px solid var(--el-border-color);
    }
  }

  &--attrs {
    padding: 1rem;
    background: hsl(var(--card));
  }

  &--title {
    margin-bottom: 0.5rem;
    font-size: 1.125rem;
    font-weight: 600;
    line-height: 1.75rem;
  }

  &--desc {
    color: var(--el-text-color-secondary);
  }

  &--search {
    display: flex;
    gap: 8px;
    align-items: center;
    padding: 10px;
    margin-bottom: 10px;
    background: hsl(var(--card));

    ::v-deep(> .el-button + .el-button) {
      margin: 0;
    }
  }

  &--header {
    background: hsl(var(--card));
  }

  &--content {
    position: relative;
    display: flex;
    flex-direction: column;
    background: hsl(var(--card));

    &.grow {
      flex-grow: 1;
      min-height: 0;
    }
  }

  &--footer {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    padding: 10px 16px;
    background: hsl(var(--card));
  }
}
</style>
