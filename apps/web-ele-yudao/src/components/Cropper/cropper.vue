<script lang="ts" setup>
import Cropper from 'cropperjs'

import { addUnit } from '#/utils'

import 'cropperjs/dist/cropper.css'

defineOptions({ name: 'Cropper' })

const props = withDefaults(
  defineProps<{
    src: string
    size?: number | string
    circled?: boolean
    realTimePreview?: boolean
  }>(),
  {
    src: '',
    size: 320,
    circled: true,
    realTimePreview: true,
  },
)

const emit = defineEmits(['cropend', 'ready', 'cropendError'])
const attrs = useAttrs()

const defaultOptions: Cropper.Options = {
  aspectRatio: 1,
  zoomable: true,
  zoomOnTouch: true,
  zoomOnWheel: true,
  cropBoxMovable: true,
  cropBoxResizable: true,
  toggleDragModeOnDblclick: true,
  autoCrop: true,
  background: true,
  highlight: true,
  center: true,
  responsive: true,
  restore: true,
  checkCrossOrigin: false,
  checkOrientation: false,
  scalable: true,
  modal: true,
  guides: true,
  movable: true,
  rotatable: true,
}

const isReady = ref(false)
const cropper = ref<Cropper>()
const cropperImageRef = ref<HTMLImageElement>()
const srcValue = ref(props.src)
const fileName = ref<string>('')
const imageDataUrl = ref<string>('')

const rootClass = computed(() => {
  return [
    attrs.class,
    'cropper-image',
    {
      [`cropper-image--circled`]: props.circled,
    },
  ]
})

const rootStyle = computed((): Recordable => {
  return { width: addUnit(props.size), height: addUnit(props.size) }
})

const imageStyle = computed((): Recordable => {
  return { width: addUnit(props.size), height: addUnit(props.size) }
})

// Get a circular picture canvas
function getRoundedCanvas() {
  const sourceCanvas = cropper.value!.getCroppedCanvas()
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('2d')!
  const width = sourceCanvas.width
  const height = sourceCanvas.height
  canvas.width = width
  canvas.height = height
  context.imageSmoothingEnabled = true
  context.drawImage(sourceCanvas, 0, 0, width, height)
  context.globalCompositeOperation = 'destination-in'
  context.beginPath()
  context.arc(width / 2, height / 2, Math.min(width, height) / 2, 0, 2 * Math.PI, true)
  context.fill()
  return canvas
}

// event: return base64 and width and height information after cropping
function croppered() {
  if (cropper.value) {
    // const cropperData = cropper.value.getData()
    const canvas = props.circled ? getRoundedCanvas() : cropper.value.getCroppedCanvas()
    canvas.toBlob((blob) => {
      if (blob) {
        const fileReader: FileReader = new FileReader()
        fileReader.readAsDataURL(blob)
        fileReader.onloadend = (event) => {
          imageDataUrl.value = (event.target?.result ?? '') as string
          emit('cropend', blob, fileName.value)
        }
        fileReader.onerror = () => {
          emit('cropendError')
        }
      }
    }, 'image/png')
  }
}

// Real-time display preview
function realTimeCroppered() {
  props.realTimePreview && croppered()
}

const debounceRealTimeCroppered = useDebounceFn(realTimeCroppered, 80)

function createCropper() {
  const cropperImage = unref(cropperImageRef)
  if (!cropperImage) {
    return
  }
  cropper.value = new Cropper(cropperImage, {
    ...defaultOptions,
    ready: () => {
      isReady.value = true
      realTimeCroppered()
      emit('ready', cropper.value)
    },
    crop() {
      debounceRealTimeCroppered()
    },
    zoom() {
      debounceRealTimeCroppered()
    },
    cropmove() {
      debounceRealTimeCroppered()
    },
  })
}

function handleBeforeUpload(file: File) {
  const reader = new FileReader()
  reader.readAsDataURL(file)
  reader.onload = (event) => {
    srcValue.value = (event.target?.result ?? '') as string
    cropper.value?.replace(srcValue.value)
    fileName.value = file.name
  }
  return false
}

let scaleX = 1
let scaleY = 1

function handlerToolbar(event: string, arg?: number) {
  if (event === 'scaleX') {
    scaleX = arg = scaleX === -1 ? 1 : -1
  }
  if (event === 'scaleY') {
    scaleY = arg = scaleY === -1 ? 1 : -1
  }
  // @ts-ignore
  cropper?.value?.[event]?.(arg)
}

onMounted(() => createCropper())
onUnmounted(() => {
  cropper.value?.destroy()
})
</script>
<template>
  <div class="cropper-layout">
    <div class="flex gap-2">
      <div :class="rootClass" :style="rootStyle">
        <img
          v-show="isReady"
          alt="Image"
          ref="cropperImageRef"
          crossorigin="anonymous"
          :src="srcValue"
          :style="imageStyle" />
      </div>
      <div class="cropper-viewer">
        <ElAvatar :src="imageDataUrl" :size="120" />
        <ElAvatar :src="imageDataUrl" :size="80" />
        <ElAvatar :src="imageDataUrl" :size="40" />
      </div>
    </div>
    <div class="flex items-center gap-2 p-2">
      <ElUpload :before-upload="handleBeforeUpload" :show-file-list="false" accept="image/*" class="flex">
        <ElButton circle>
          <Icon icon="carbon:upload" />
        </ElButton>
      </ElUpload>
      <el-divider direction="vertical" />
      <div class="flex flex-1">
        <ElButton circle @click="handlerToolbar('reset')">
          <Icon icon="carbon:rotate-180" />
        </ElButton>
        <ElButton circle @click="handlerToolbar('rotate', -45)">
          <Icon icon="carbon:rotate-counterclockwise" />
        </ElButton>
        <ElButton circle @click="handlerToolbar('rotate', 45)">
          <Icon icon="carbon:rotate-clockwise" />
        </ElButton>
        <ElButton circle @click="handlerToolbar('scaleX')">
          <Icon icon="carbon:arrows-horizontal" />
        </ElButton>
        <ElButton circle @click="handlerToolbar('scaleY')">
          <Icon icon="carbon:arrows-vertical" />
        </ElButton>
        <ElButton circle @click="handlerToolbar('zoom', 0.1)">
          <Icon icon="carbon:zoom-in" />
        </ElButton>
        <ElButton circle @click="handlerToolbar('zoom', -0.1)">
          <Icon icon="carbon:zoom-out" />
        </ElButton>
      </div>
    </div>
  </div>
</template>
<style lang="scss" scoped>
.cropper-layout {
  display: flex;
  flex-direction: column;
  gap: 16px;
  align-items: center;
  justify-content: center;
  height: 100%;

  .cropper-image {
    background: #eee;
    background-image:
      linear-gradient(45deg, rgb(0 0 0 / 25%) 25%, transparent 0, transparent 75%, rgb(0 0 0 / 25%) 0),
      linear-gradient(45deg, rgb(0 0 0 / 25%) 25%, transparent 0, transparent 75%, rgb(0 0 0 / 25%) 0);
    background-position:
      0 0,
      12px 12px;
    background-size: 24px 24px;

    &--circled {
      .cropper-view-box,
      .cropper-face {
        border-radius: 50%;
      }
    }
  }

  .cropper-viewer {
    display: flex;
    flex-direction: column;
    gap: 16px;
    align-items: center;
    min-width: 0;
  }
}
</style>
