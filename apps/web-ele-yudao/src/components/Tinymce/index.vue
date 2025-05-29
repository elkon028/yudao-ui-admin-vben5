<script lang="ts" setup>
import type { Editor, RawEditorOptions } from 'tinymce'

import { usePreferences } from '@vben/preferences'

import tinymce from 'tinymce'

import { plugins, toolbar } from './options'
import { bindHandlers, uuid } from './utils'

interface TinymceProps {
  width?: number | string
  height?: number | string
  inline?: boolean
  menubar?: boolean
  readonly?: boolean
  disabled?: boolean
  modelValue?: string
  autoUploadImage?: boolean
  modelEvents?: string | string[]
  outputFormat?: 'html' | 'text'
  placeholder?: string
}

defineOptions({ name: 'Tinymce' })

const props = withDefaults(defineProps<TinymceProps>(), {
  width: '862px',
  height: '100%',
  inline: false,
  readonly: false,
  disabled: false,
  menubar: true,
  autoUploadImage: false,
  modelValue: '',
  outputFormat: 'html',
  placeholder: '请输入内容',
})

const emit = defineEmits(['update:modelValue'])

const { isDark, locale } = usePreferences()
const attrs = useAttrs()
const editorRef = ref()
const editor = ref<Editor>()

const { width, height, inline, menubar, readonly, disabled, modelValue, outputFormat, autoUploadImage, placeholder } =
  props

const options = (selector: string): RawEditorOptions => {
  return {
    width,
    height,
    inline,
    menubar,
    plugins,
    toolbar,
    readonly,
    disabled,
    selector,
    placeholder,
    branding: false,
    promotion: false,
    draggable_modal: true,
    paste_data_images: true,
    resize: 'both',
    license_key: 'gpl',
    toolbar_mode: 'sliding',
    base_url: '/response/tinymce',
    skin: isDark.value ? 'tinymce-5-dark' : 'tinymce-5',
    language: locale.value === 'zh-CN' ? 'zh_CN' : 'en',
    content_css: isDark.value ? 'dark' : 'default',
    indentation: '20px', // 缩进大小
    nonbreaking_wrap: false,
    nonbreaking_force_tab: true,
    quickbars_insert_toolbar: '',
    font_size_input_default_unit: 'px',
    font_size_formats: '10px 12px 14px 16px 20px 24px 28px 32px 36px',
    quickbars_selection_toolbar:
      'bold italic underline strikethrough | forecolor backcolor removeformat | quicklink blockquote',
    setup: (ed: Editor) => {
      ed.on('init', (e) => {
        ed.setContent(modelValue || '')
        bindHandlers(e, attrs, ed)
      })
      ed.on('change input undo redo', () => {
        emit('update:modelValue', ed.getContent({ format: outputFormat }))
      })
      // ed.on('keydown', (evt) => {
      //   if (evt.keyCode === 9) {
      //     if (evt.shiftKey) {
      //       ed.execCommand('Outdent')
      //     } else {
      //       ed.execCommand('Indent')
      //     }

      //     evt.preventDefault()
      //     evt.stopPropagation()
      //   }
      // })
      editor.value = ed
    },
    images_upload_handler: async (blobInfo, progress) => {
      if (autoUploadImage) {
        // 1. 上传图片，获取 URL
        const { httpRequest } = useUpload()
        // 2. 将 Blob 转换为 File
        const blob = blobInfo.blob()
        const file = new File([blob], blobInfo.filename(), { type: blob.type })
        return await httpRequest(file, (e) => {
          progress((e.loaded / e.total!) * 100)
        })
      } else {
        return `data:${blobInfo.blob().type};base64,${blobInfo.base64()}`
      }
    },
  } as RawEditorOptions
}

const useTextarea = () => {
  // 重建 textarea 元素, 重新初始化 tinymce，解决 dark 切换时 tinymce 无法切换主题的问题
  editor.value?.remove()
  const el = document.createElement('textarea')
  const tinymceId = uuid('tinymce')
  el.setAttribute('id', tinymceId)
  el.style.visibility = 'hidden' // 隐藏 textarea 元素，否则会闪现 textarea 元素
  editorRef.value.innerHTML = ''
  editorRef.value.append(el)
  return tinymceId
}

const initEditor = async () => {
  const tinymceId = useTextarea()
  await tinymce?.init(options(`#${tinymceId}`))
}

onMounted(async () => {
  await nextTick()
  if (editorRef.value) {
    await initEditor()
  }
})

onBeforeUnmount(() => {
  editor.value?.remove()
})

watch(
  () => [props.disabled, props.readonly],
  ([newDisabled, newReadonly], [oldDisabled, oldReadonly]) => {
    if (newDisabled !== oldDisabled) {
      editor.value?.options.set('disabled', newDisabled)
    }
    if (newReadonly !== oldReadonly) {
      editor.value?.mode.set(newReadonly ? 'readonly' : 'design')
    }
  },
)

/**
 *
 * TODO: 切换主题时，不 reinit
 * 是否能写个插件？
 * 思路：<link rel="stylesheet" type="text/css" id="mce-*" href="/tinymce/skins/ui/tinymce-5/skin.css">
 * 1. 编辑器 skin:
 *  替换 id="mce-*" 的 link 标签
 * 2. 编辑器 content_css:
 *  替换 iframe 的 id="mce-*" 的 link 标签
 */
watch(isDark, async () => {
  await initEditor()
})

watch(
  () => props.modelValue,
  (value, prevValue) => {
    if (
      editor.value &&
      typeof value === 'string' &&
      value !== prevValue &&
      value !== editor.value.getContent({ format: outputFormat })
    ) {
      editor.value.setContent(value)
    }
  },
)
</script>
<template>
  <div ref="editorRef" class="tinymce-container size-full"></div>
</template>
