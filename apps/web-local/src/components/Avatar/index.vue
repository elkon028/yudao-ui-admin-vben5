<script setup lang="ts">
import { IconEdit } from '#/icons'
import { addUnit } from '#/utils'

defineOptions({
  inheritAttrs: false,
})

const {
  alt = 'avatar',
  edit = false,
  size = 40,
} = defineProps<{
  alt?: string
  edit?: boolean
  size?: '' | 'default' | 'large' | 'small' | number
}>()

const styles = computed(() => {
  const len = ref(0)
  const pos = ref(0)
  const iconSize = ref(0)
  const defaultSize: KeyValue = {
    default: 40,
    large: 56,
    small: 24,
  }
  len.value = ['default', 'large', 'small'].includes(String(size)) ? defaultSize[String(size)] : size

  iconSize.value = len.value / 2.6
  if (iconSize.value > 32) {
    iconSize.value = 32
  } else if (iconSize.value < 10) {
    iconSize.value = 10
  }

  const style = {
    color: '',
    iconFontSize: addUnit(iconSize.value / 2),
    iconHeight: addUnit(iconSize.value),
    iconInset: '',
    iconWidth: addUnit(iconSize.value),
  }

  // 计算 edit-trigger-icon 的位置
  pos.value = Math.sqrt(2 * len.value ** 2) // 斜边长
  pos.value = ((pos.value - len.value) / 2) ** 2
  pos.value = Math.sqrt(pos.value / 2)

  if (alt) {
    // 根据 alt 文字内容计算背景
    const temp = []
    temp.push('#')
    for (const char of alt) {
      temp.push(Number.parseInt(String(char.codePointAt(0)), 10).toString(16))
    }
    style.color = temp.slice(0, 5).join('').slice(0, 4)
  }

  style.iconInset = addUnit(pos.value - iconSize.value / 2)

  return style
})
</script>
<template>
  <div class="el-avatar-plus">
    <ElAvatar v-bind="$attrs" :size="size" :style="{ background: styles.color }">
      <slot v-if="$slots.default"></slot>
      <template v-else-if="alt">
        {{ alt.charAt(0).toUpperCase() }}
      </template>
    </ElAvatar>
    <div
      v-if="edit"
      :style="{
        color: styles.color,
        right: styles.iconInset,
        bottom: styles.iconInset,
        width: styles.iconWidth,
        height: styles.iconHeight,
        fontSize: styles.iconFontSize,
      }"
      class="edit-trigger-icon">
      <IconEdit />
    </div>
  </div>
</template>
<style lang="scss" scoped>
.el-avatar-plus {
  position: relative;
  display: inline-block;

  .edit-trigger-icon {
    position: absolute;
    z-index: 1;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    background-color: var(--el-color-info-light-5);
    border-radius: 100%;
    transition: background-color 0.1s cubic-bezier(0, 0, 1, 1);

    &:hover {
      background-color: var(--el-color-info-light-3);
    }
  }
}
</style>
