<script setup lang="ts">
import { IconArrowDown } from '#/icons'

defineOptions({
  name: 'SearchLayout',
})

const props = defineProps({
  cols: {
    type: Number,
    default: 3,
  },
  labelWidth: {
    type: [Number, String],
    default: 56,
  },
})

const extended = ref(false)

const gridClass = computed(() => {
  return `grid-cols-${Math.max(props.cols, 1)}`
})

provide('formContext', reactive({ ...toRefs(props) }))
</script>

<template>
  <div :class="{ extended }" class="search-layout">
    <div class="search-layout--wrapper">
      <div :class="gridClass" class="search-grid grid gap-3">
        <slot></slot>
      </div>
    </div>
    <div class="search-layout--extra">
      <slot name="extra"></slot>
    </div>
    <ElLink class="search-layout--expander" @click="extended = !extended">
      <span>{{ extended ? '收起' : '展开' }}</span>
      <IconArrowDown />
    </ElLink>
  </div>
</template>
<style lang="scss" scoped>
.search-layout {
  /* stylelint-disable-next-line property-no-unknown */
  interpolate-size: allow-keywords;
  display: flex;
  gap: 8px;
  align-items: flex-start;
  width: 100%;
  height: 52px;
  padding: 10px;
  overflow-y: hidden;
  // border-bottom: 1px solid var(--el-border-color-lighter);
  transition: all 0.5s;

  &--wrapper {
    flex: 1;
    width: 100%;

    .search-grid {
      width: 100%;
    }
  }

  &--extra {
    align-self: flex-end;
  }

  &--expander {
    svg {
      transition: all 0.5s;
    }
  }

  &.extended {
    height: max-content;

    .search-layout--expander svg {
      transform: rotate(-180deg);
    }
  }
}
</style>
