<script lang="ts" setup>
import type { UploadFile, UploadProgressEvent, UploadRequestOptions, UploadUserFile } from 'element-plus'

import type { AxiosResponse } from '@vben/request'

import type { UploadListType } from './typing'

import type { AxiosProgressEvent } from '#/api'

import { ref, toRefs, watch } from 'vue'

import { $t } from '@vben/locales'
import { isFunction, isObject, isString } from '@vben/utils'

import { ElMessage, ElUpload } from 'element-plus'

import { addUnit } from '#/utils'

import { checkImgType, defaultImageAccepts } from './helper'
import { UploadResultStatus } from './typing'

defineOptions({ name: 'ImageUpload', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    // 根据后缀，或者其他
    accept?: string[]
    api?: (file: File, onUploadProgress?: AxiosProgressEvent) => Promise<AxiosResponse<any>>
    // 上传的目录
    directory?: string
    disabled?: boolean
    helpText?: string
    listType?: UploadListType
    // UI 大小
    size?: number | string
    // 最大数量的文件，Infinity不限制
    limit?: number
    // 文件最大多少MB
    maxSize?: number
    // 是否显示下面的描述
    showDescription?: boolean
    // 是否显示 show-file-list
    showFileList?: boolean
    modelValue?: string | string[]
  }>(),
  {
    value: () => [],
    accept: () => defaultImageAccepts,
    listType: 'picture-card',
    helpText: '',
    size: 60,
    maxSize: 15,
    limit: 1,
    api: undefined,
    disabled: false,
    showFileList: false,
    showDescription: false,
    directory: undefined,
  },
)

const emit = defineEmits(['change', 'update:modelValue', 'delete'])
const { accept, helpText, limit, maxSize } = toRefs(props)
const isInnerOperate = ref<boolean>(false)
const { httpRequest, useUploadType } = useUpload(props.directory)
const { getStringAccept } = useUploadType({
  acceptRef: accept,
  helpTextRef: helpText,
  limitRef: limit,
  maxSizeRef: maxSize,
})

const fileList = ref<UploadUserFile[]>([])
const isLtMsg = ref<boolean>(true) // 文件大小错误提示
const isActMsg = ref<boolean>(true) // 文件类型错误提示
const isFirstRender = ref<boolean>(true) // 是否第一次渲染

const imagePreview = reactive({
  show: false,
  index: 0,
})

watch(
  () => props.modelValue,
  async (v) => {
    if (isInnerOperate.value) {
      isInnerOperate.value = false
      return
    }
    let value: string | string[] = []
    if (v) {
      if (Array.isArray(v)) {
        value = v
      } else {
        value.push(v)
      }
      fileList.value = value
        .map((item, i) => {
          if (item && isString(item)) {
            return {
              uid: -i,
              name: item.slice(Math.max(0, item.lastIndexOf('/') + 1)),
              status: UploadResultStatus.SUCCESS,
              url: item,
            } as UploadFile
          } else if (item && isObject(item)) {
            const file = item as Record<string, any>
            return {
              uid: file.uid || -i,
              name: file.name || '',
              status: UploadResultStatus.SUCCESS,
              url: file.url,
            } as UploadFile
          }
          return null
        })
        .filter(Boolean) as UploadFile[]
    }
    if (!isFirstRender.value) {
      emit('change', value)
      isFirstRender.value = false
    }
  },
  {
    immediate: true,
    deep: true,
  },
)

const handlePreview = async (file: UploadFile) => {
  imagePreview.show = true
  imagePreview.index = fileList.value.findIndex((item) => item.uid === file.uid)
}

const handleRemove = async (file: UploadFile) => {
  if (fileList.value) {
    const index = fileList.value.findIndex((item) => item.uid === file.uid)
    index !== -1 && fileList.value.splice(index, 1)
    const value = getValue()
    isInnerOperate.value = true
    emit('update:modelValue', value)
    emit('change', value)
    emit('delete', file)
  }
}

const beforeUpload = async (file: File) => {
  const { maxSize, accept } = props
  const isAct = checkImgType(file, accept)
  if (!isAct) {
    ElMessage.error($t('ui.upload.acceptUpload', [accept]))
    isActMsg.value = false
    // 防止弹出多个错误提示
    setTimeout(() => (isActMsg.value = true), 1000)
    return false
  }
  const isLt = file.size / 1024 / 1024 > maxSize
  if (isLt) {
    ElMessage.error($t('ui.upload.maxSizeMultiple', [maxSize]))
    isLtMsg.value = false
    // 防止弹出多个错误提示
    setTimeout(() => (isLtMsg.value = true), 1000)
    return false
  }
  return true
}

async function customRequest(options: UploadRequestOptions) {
  let { api } = props
  if (!api || !isFunction(api)) {
    api = httpRequest
  }
  try {
    // 上传文件
    const progressEvent: AxiosProgressEvent = (e) => {
      const percent = Math.trunc((e.loaded / e.total!) * 100)
      options.onProgress!({
        percent,
        total: e.total || 0,
        loaded: e.loaded || 0,
        lengthComputable: true,
      } as unknown as UploadProgressEvent)
    }

    const res = await api?.(options.file, progressEvent)

    // 触发上传成功
    options.onSuccess!(res)
  } catch (error: any) {
    console.error(error)
    options.onError!(error)
  }
}

function handleSuccess(response: string, uploadFile: UploadFile) {
  if (response) {
    fileList.value.some((item) => {
      if (item.uid === uploadFile.uid) {
        item.response = response // 赋值上传接口的返回值
        // 更新文件
        const value = getValue()
        isInnerOperate.value = true
        emit('update:modelValue', value)
        emit('change', value)
        return true
      }
      return false
    })
  }
}

function handleExceed(_files: File[], uploadFiles: UploadUserFile[]) {
  if (limit.value > 1 && uploadFiles.length >= limit.value) {
    ElMessage.error($t('ui.upload.limit', [limit.value]))
  }
}

function getValue() {
  const list = (fileList.value || [])
    .filter((item) => item?.status === UploadResultStatus.SUCCESS)
    .map((item: any) => {
      return item?.response || item?.url
    })
  // add by 芋艿：【特殊】单个文件的情况，获取首个元素，保证返回的是 String 类型
  if (props.limit === 1) {
    return list.length > 0 ? list[0] : ''
  }
  return list
}

const baseStyle = computed(() => {
  // see: src/styles/element.scss
  return {
    '--x-upload-picture-card-size': addUnit(props.size),
  }
})

const showFileLists = computed(() => {
  return props.showFileList || props.listType === 'picture-card'
})

const showTrigger = computed(() => {
  return !(props.listType === 'picture-card' && limit.value === 1 && fileList.value?.length >= 1)
})
</script>

<template>
  <div class="x-image-upload" :class="{ 'hide-trigger': !showTrigger }">
    <ElUpload
      v-bind="$attrs"
      v-model:file-list="fileList"
      :style="baseStyle"
      :accept="getStringAccept"
      :before-upload="beforeUpload"
      :http-request="customRequest"
      :disabled="disabled"
      :list-type="listType"
      :limit="limit"
      :multiple="limit > 1"
      :show-file-list="showFileLists"
      :on-exceed="handleExceed"
      :on-success="handleSuccess"
      :on-preview="handlePreview"
      :on-remove="handleRemove">
      <template v-if="$slots.default">
        <slot></slot>
      </template>
      <template v-else-if="showTrigger">
        <div class="flex size-full flex-col items-center justify-center gap-1">
          <Icon icon="carbon:cloud-upload" width="24" />
          <el-text tag="div" class="w-full !px-1 text-center" truncated>{{ $t('ui.upload.imgUpload') }}</el-text>
        </div>
      </template>
    </ElUpload>
    <div v-if="showDescription" class="mt-2 text-xs text-gray-400">
      <div>允许类型：{{ getStringAccept.split(',') }}</div>
      <div>文件大小：{{ maxSize }}MB / 1个 最多上传：{{ limit }}个</div>
    </div>
    <el-image-viewer
      v-if="imagePreview.show"
      show-progress
      :url-list="fileList.map((item) => item.url!)"
      :initial-index="imagePreview.index"
      @close="imagePreview.show = false" />
  </div>
</template>
