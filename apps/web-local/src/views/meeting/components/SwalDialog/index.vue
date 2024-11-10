<script setup>
import { addUnit, sound } from '../../libs/utils'
import { useDraggable } from './useDraggable'

import 'animate.css'

defineOptions({
  name: 'SwalDialog',
})

const props = defineProps({
  title: {
    type: String,
    default: '',
  },
  drag: {
    type: Boolean,
    default: false,
  },
  width: {
    type: [Number, String],
    default: 'auto',
  },
  position: {
    type: String,
    // 位置 top | center | left
    default: 'center',
  },
  showClose: {
    type: Boolean,
    default: true,
  },
})

const emit = defineEmits(['opened', 'closed'])

const showModel = defineModel()
const showDialog = ref(false)
const swalRef = ref()
const dragRef = ref()

useDraggable(swalRef, dragRef, props.drag, false, 32)

watch(
  showModel,
  async () => {
    if (showModel.value) {
      sound('left')
      showDialog.value = true
      // 打开时 监听动画是否结束
      await nextTick()
      const cleanup = useEventListener(swalRef.value, 'animationend', () => {
        if (!showModel.value) {
          cleanup() // 清除监听
          showDialog.value = false // 动画结束后才关闭 dialog
        }
        emit(showModel.value ? 'opened' : 'closed')
      })
    }
  },
  { immediate: true },
)

const swalClass = computed(() => {
  return [{ drag: props.drag }, props.position]
})

const swalStyle = computed(() => {
  const styles = {}

  if (props.width) {
    styles.width = addUnit(props.width)
  }

  // 切换动画名称 触发动画 yarn add animate.css
  if (['center', 'top'].includes(props.position)) {
    styles.animationName = showModel.value ? 'fadeInDown' : 'fadeOutUp'
  }

  return styles
})

function onClosed() {
  showModel.value = false
}
</script>

<template>
  <div v-if="showDialog" :class="swalClass" class="swal-container">
    <section ref="swalRef" :style="swalStyle" class="swal-dialog">
      <header ref="dragRef" class="swal-header">
        <div class="swal-header--wrap">
          <slot v-if="$slots.header" name="header"></slot>
          <div v-else-if="title" class="title">{{ title }}</div>
        </div>
        <button v-if="showClose" class="close" @click="onClosed()">
          <i class="icon-[fa6-solid--xmark]"></i>
        </button>
      </header>
      <main class="swal-body">
        <slot></slot>
      </main>
      <footer v-if="$slots.footer" class="swal-footer">
        <slot name="footer"></slot>
      </footer>
    </section>
  </div>
</template>

<style lang="scss">
.swal-container {
  --sfu-box-shadow: 0px 8px 16px 0px rgb(0 0 0);
  --swal-background: linear-gradient(135deg, rgb(26 26 26), rgb(79 79 79));

  position: absolute;
  inset: 0;
  z-index: 10;
  display: grid;
  grid-template-areas:
    'top-start top top-end'
    'center-start center center-end'
    'bottom-start bottom-center bottom-end';
  grid-template-rows: minmax(min-content, auto) minmax(min-content, auto) minmax(min-content, auto);
  height: 100%;
  padding: 10px;
  padding: 0.625em;
  overflow-x: hidden;
  background: rgb(0 0 0 / 40%);
  transition: background-color 0.1s;

  .swal-dialog {
    position: relative;
    display: grid;
    grid-template-columns: minmax(0, 100%);
    max-width: 100%;
    color: #fff;
    background: var(--swal-background);
    border-radius: 5px;
    box-shadow: var(--sfu-box-shadow);
    animation-duration: 0.5s;
    animation-direction: normal;

    .swal-header {
      position: relative;
      display: flex;
      align-items: center;
      max-width: 100%;
      padding: 0 15px;
      font-size: 1.875em;
      font-weight: 600;

      &--wrap {
        flex: 1;
      }

      .title {
        padding: 16px;
      }

      .close {
        margin-left: 16px;
        font-size: 20px;
        color: rgb(255 255 255 / 60%);

        &:hover {
          color: rgb(255 255 255 / 80%);
        }
      }
    }

    .swal-body {
      padding: 16px;
    }

    .swal-footer {
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 16px;
    }
  }

  &.top {
    .swal-dialog {
      align-self: start;
    }
  }

  &.center {
    .swal-dialog {
      grid-row: 2;
      grid-column: 2;
      place-self: center center;
    }
  }

  &.drag {
    .swal-dialog {
      .swal-header {
        cursor: move;
      }
    }
  }
}
</style>
