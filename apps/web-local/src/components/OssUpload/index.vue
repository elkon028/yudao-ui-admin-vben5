<script setup lang="ts">
import type { Checkpoint } from 'ali-oss'

import OSS from 'ali-oss'

import { useOssClient } from '#/api'
import { addUnit } from '#/utils'

defineOptions({
  name: 'Upload',
  inheritAttrs: false,
})

const props = defineProps({
  path: {
    type: String,
    default: 'default',
  },
  name: {
    type: String,
    default: 'file',
  },
  data: {
    type: Object,
    default: () => {
      return {}
    },
  },
  files: {
    type: Array,
    default: () => {
      return []
    },
  },
  size: {
    type: [Number, String],
    default: 60,
  },
  circle: Boolean,
})

const emit = defineEmits(['onSuccess'])

export interface UploadRawFile extends File {
  uid: number
}

export type UploadStatus = 'fail' | 'ready' | 'success' | 'uploading'

export interface UploadFile {
  name: string
  percentage?: number
  status: UploadStatus
  size?: number
  response?: unknown
  uid: number
  url?: string
  raw?: UploadRawFile
  checkpoint?: Checkpoint | undefined
}

export declare type UploadFiles = UploadFile[]

const { path, size } = toRefs(props)

const rootStyle = computed(() => {
  return { '--el-upload-plus-size': addUnit(size.value) }
})

function useOssUpload() {
  const baseURL = import.meta.env.VITE_ALIYUN_OSS_BASE_URL
  const uploadResult = ref<KeyValue>()
  const uploadFile = ref<UploadFile>({
    uid: 0,
    name: '',
    status: 'ready',
  })

  const uploadFiles = ref<UploadFiles>([])

  async function onUpload(file: UploadFile, files: UploadFiles) {
    uploadFile.value = file
    uploadFiles.value = files

    uploadFile.value.status = 'uploading'
    try {
      const ossClient: OSS = await useOssClient()
      const result = await ossClient.multipartUpload(`${path.value}/${file.name}`, file.raw, {
        checkpoint: uploadFile.value.checkpoint,
        progress: (p, cpt) => {
          uploadFile.value.checkpoint = cpt
          uploadFile.value.percentage = Math.floor(p * 100)
        },
        parallel: 4, // 并发上传的分片数量
        partSize: 1024 * 1024, // 设置分片大小。默认值为1 MB，最小值为100 KB。
        mime: file.raw?.type,
      })

      uploadFile.value.status = 'success'
      uploadResult.value = {
        ...result,
        src: `${baseURL}/${result.name}`,
      }
      emit('onSuccess', uploadResult.value)
    } catch {
      uploadFile.value.status = 'fail'
    }
  }

  return { uploadResult, uploadFile, uploadFiles, onUpload }
}

const { uploadFile, uploadResult, onUpload } = useOssUpload()
</script>
<template>
  <div :class="{ circle }" :style="rootStyle" class="el-upload-plus">
    <ElUpload :auto-upload="false" :on-change="onUpload" :show-file-list="false" class="el-upload-plus--wrapper">
      <slot :src="uploadResult?.src"></slot>
    </ElUpload>
    <div v-if="uploadFile.status === 'uploading'" class="el-upload-plus--loading">
      <el-progress :percentage="uploadFile.percentage" :width="Number(size) * 0.8" type="circle" />
    </div>
  </div>
</template>
<style lang="scss" scoped>
.el-upload-plus {
  --el-upload-plus-size: 60px;

  position: relative;
  display: inline-flex;
  width: var(--el-upload-plus-size);
  height: var(--el-upload-plus-size);

  &--wrapper {
    width: 100%;
    height: 100%;

    ::v-deep(.el-upload) {
      width: 100%;
      height: 100%;
    }
  }

  &.circle {
    border-radius: 100%;
  }

  &--loading {
    position: absolute;
    inset: 0;
    z-index: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    background-color: var(--el-mask-color);

    ::v-deep(.el-progress__text) {
      font-size: 14px !important;
    }
  }

  &--inner {
    position: absolute;
    inset: auto 0 0;
    z-index: 2;
    display: flex;
    align-items: center;
    justify-content: space-around;
    padding: 5px;
    background-color: var(--el-overlay-color-lighter);
    opacity: 0;
    transition: all 0.5s;

    .icon {
      cursor: pointer;
      border-radius: 100%;
    }
  }

  &:hover {
    .el-upload-plus--inner {
      opacity: 1;
    }
  }
}
</style>
