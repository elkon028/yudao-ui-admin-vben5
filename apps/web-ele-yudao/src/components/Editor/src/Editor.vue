<script lang="ts" setup>
import type { IDomEditor, IEditorConfig } from '@wangeditor/editor'

import { useAppConfig } from '@vben/hooks'
import { useAccessStore } from '@vben/stores'

// @ts-ignore
import { Editor, Toolbar } from '@wangeditor/editor-for-vue'
import { ElMessage } from 'element-plus'

import { addUnit } from '#/utils'

interface IProps {
  editorId?: string
  height?: number | string
  editorConfig?: Record<string, any>
  readonly?: boolean
}

type InsertFnType = (url: string, alt: string, href: string) => void

defineOptions({ name: 'Editor' })

const props = withDefaults(defineProps<IProps>(), {
  editorId: 'wangeEditor',
  height: '500px',
  editorConfig: () => {
    return {}
  },
  readonly: false,
})

const emit = defineEmits(['change'])

const { apiURL } = useAppConfig(import.meta.env, import.meta.env.PROD)

const accessStore = useAccessStore()
const modelValue = defineModel({ type: String, default: '' })

// 编辑器实例，必须用 shallowRef
const editorRef = shallowRef<IDomEditor>()

// 编辑器配置
const editorConfig = computed((): IEditorConfig => {
  return Object.assign(
    {
      placeholder: '请输入内容...',
      readOnly: props.readonly,
      customAlert: (s: string, t: string) => {
        switch (t) {
          case 'error': {
            ElMessage.error(s)
            break
          }
          case 'info': {
            ElMessage.info(s)
            break
          }
          case 'success': {
            ElMessage.success(s)
            break
          }
          case 'warning': {
            ElMessage.warning(s)
            break
          }
          default: {
            ElMessage.info(s)
            break
          }
        }
      },
      autoFocus: false,
      scroll: true,
      MENU_CONF: {
        uploadImage: {
          server: apiURL,
          // 单个文件的最大体积限制，默认为 2M
          maxFileSize: 5 * 1024 * 1024,
          // 最多可上传几个文件，默认为 100
          maxNumberOfFiles: 10,
          // 选择文件时的类型限制，默认为 ['image/*'] 。如不想限制，则设置为 []
          allowedFileTypes: ['image/*'],

          // 自定义增加 http  header
          headers: {
            Accept: '*',
            // 使用 refreshToken，而不使用 accessToken 的原因：Editor 无法方便的刷新访问令牌
            Authorization: `Bearer ${accessStore.refreshToken}`,
            'tenant-id': import.meta.env.VITE_TENANT_ID,
          },

          // 超时时间，默认为 10 秒
          timeout: 5 * 1000, // 5 秒

          // form-data fieldName，后端接口参数名称，默认值wangeditor-uploaded-image
          fieldName: 'file',

          // 上传之前触发
          onBeforeUpload(file: File) {
            // console.log(file)
            return file
          },
          // 上传进度的回调函数
          onProgress(progress: number) {
            // progress 是 0-100 的数字
            console.log('progress', progress)
          },
          onSuccess(file: File, res: any) {
            console.log('onSuccess', file, res)
          },
          onFailed(file: File, res: any) {
            ElMessage.error(res.message)
            console.log('onFailed', file, res)
          },
          onError(file: File, err: any, res: any) {
            ElMessage.error(err.message)
            console.error('onError', file, err, res)
          },
          // 自定义插入图片
          customInsert(res: any, insertFn: InsertFnType) {
            insertFn(res.data, 'image', res.data)
          },
        },
        uploadVideo: {
          server: apiURL,
          // 单个文件的最大体积限制，默认为 10M
          maxFileSize: 10 * 1024 * 1024,
          // 最多可上传几个文件，默认为 100
          maxNumberOfFiles: 10,
          // 选择文件时的类型限制，默认为 ['video/*'] 。如不想限制，则设置为 []
          allowedFileTypes: ['video/*'],

          // 自定义增加 http  header
          headers: {
            Accept: '*',
            // 使用 refreshToken，而不使用 accessToken 的原因：Editor 无法方便的刷新访问令牌
            Authorization: `Bearer ${accessStore.refreshToken}`,
            'tenant-id': import.meta.env.VITE_TENANT_ID,
          },

          // 超时时间，默认为 30 秒
          timeout: 15 * 1000, // 15 秒

          // form-data fieldName，后端接口参数名称，默认值wangeditor-uploaded-image
          fieldName: 'file',

          // 上传之前触发
          onBeforeUpload(file: File) {
            // console.log(file)
            return file
          },
          // 上传进度的回调函数
          onProgress(progress: number) {
            // progress 是 0-100 的数字
            console.log('progress', progress)
          },
          onSuccess(file: File, res: any) {
            console.log('onSuccess', file, res)
          },
          onFailed(file: File, res: any) {
            ElMessage.error(res.message)
            console.log('onFailed', file, res)
          },
          onError(file: File, err: any, res: any) {
            ElMessage.error(err.message)
            console.error('onError', file, err, res)
          },
          // 自定义插入图片
          customInsert(res: any, insertFn: InsertFnType) {
            insertFn(res.data, 'mp4', res.data)
          },
        },
      },
      uploadImgShowBase64: true,
    },
    props.editorConfig || {},
  )
})

const editorStyle = computed(() => {
  return {
    height: addUnit(props.height),
  }
})

const handleCreated = (editor: IDomEditor) => {
  editorRef.value = editor
}

// 回调函数
const handleChange = (editor: IDomEditor) => {
  emit('change', editor)
}

// 组件销毁时，及时销毁编辑器
onBeforeUnmount(() => {
  const editor = unref(editorRef.value)

  // 销毁，并移除 editor
  editor?.destroy()
})

const getEditorRef = async (): Promise<IDomEditor> => {
  await nextTick()
  return unref(editorRef.value) as IDomEditor
}

defineExpose({
  getEditorRef,
})
</script>

<template>
  <div class="editer-container">
    <!-- 工具栏 -->
    <Toolbar :editor="editorRef" :editor-id="editorId" class="toolbar" />
    <!-- 编辑器 -->
    <Editor
      v-model="modelValue"
      :default-config="editorConfig"
      :editor-id="editorId"
      :style="editorStyle"
      class="editor"
      @on-change="handleChange"
      @on-created="handleCreated" />
  </div>
</template>

<style src="@wangeditor/editor/dist/css/style.css"></style>
<style lang="scss" scoped>
.editer-container {
  display: flex;
  flex-direction: column;
  height: 100%;
  border: var(--el-border);

  :deep(.toolbar) {
    border-bottom: var(--el-border);

    .w-e-bar-item,
    .w-e-bar-divider {
      height: 40px;
      padding: 0;
    }
  }

  :deep(.editor) {
    flex: 1;
    min-height: 0;
  }
}
</style>
