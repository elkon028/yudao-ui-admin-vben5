<script lang="ts" setup>
import { useVbenModal } from '@vben/common-ui'

defineProps({
  size: {
    type: Number,
    default: 320,
  },
})

const emit = defineEmits(['submit'])

const blobFile = ref<Blob | File>()
const fileName = ref<string>('')
const modelValue = defineModel({ default: '' })

const onCropend = (blob: Blob | File, filename: string) => {
  blobFile.value = blob
  fileName.value = filename
}

const [CropperModal, modelApi] = useVbenModal({
  title: '裁剪头像',
  draggable: true,
  confirmText: '确认并保存',
  onConfirm: () => {
    emit('submit', blobFile.value, fileName.value, modelApi)
  },
})
</script>
<template>
  <ElAvatar
    :src="modelValue"
    :size="size"
    class="cursor-pointer !outline-dashed !outline-1 !outline-offset-2 !outline-sky-300 hover:!outline-sky-500"
    @error="() => true"
    @click="modelApi.open()">
    <Icon icon="carbon:user" width="60%" height="60%" />
  </ElAvatar>
  <CropperModal>
    <Cropper :src="modelValue" @cropend="onCropend" />
  </CropperModal>
</template>
