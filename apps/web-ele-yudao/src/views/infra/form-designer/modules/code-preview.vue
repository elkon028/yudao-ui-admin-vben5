<!-- eslint-disable no-useless-escape -->
<script setup lang="ts">
import { useVbenModal } from '@vben/common-ui'

import FormCreate from '@form-create/element-ui'

const message = useMessage()
const data = reactive<Recordable>({})

const makeTemplate = (designer: any) => {
  const rule = designer.value.getRule()
  const option = designer.value.getOption()
  return `<template>
    <FormCreate
      v-model:api="fApi"
      :rule="rule"
      :option="option"
      @submit="onSubmit"
    ></FormCreate>
  </template>
  <script setup lang="ts">
    const faps = ref(null)
    const rule = ref('')
    const option = ref('')
    const init = () => {
      rule.value = formCreate.parseJson('${FormCreate.toJson(rule).replaceAll('\\', '\\\\')}')
      option.value = formCreate.parseJson('${JSON.stringify(option)}')
    }
    const onSubmit = (formData) => {
      // todo 提交表单
    }
    init()
  <\/script>`
}

const [Modal, ModalApi] = useVbenModal({
  draggable: true,
  onOpened: () => {
    try {
      ModalApi.lock()
      const { type, lang, designer } = ModalApi.getData()
      data.lang = lang
      if (type === 0) {
        data.title = '生成 JSON'
        data.code = designer.value.getRule()
      } else if (type === 1) {
        data.title = '生成 Options'
        data.code = designer.value.getOption()
      } else if (type === 2) {
        data.title = '生成组件'
        data.code = makeTemplate(designer)
      }
    } finally {
      ModalApi.unlock()
    }
  },
})

/** 复制 */
const copy = async (text: string) => {
  // const textToCopy = JSON.stringify(text, null, 2)
  const { copy, copied, isSupported } = useClipboard({ source: text })
  if (isSupported) {
    await copy()
    if (unref(copied)) {
      message.success('复制成功')
    }
  } else {
    message.error('复制失败')
  }
}
</script>
<template>
  <Modal :title="data.title" :footer="false" :fullscreen-button="false" content-class="p-0">
    <ElButton circle @click="copy(data.code)" class="absolute right-4 top-4 z-10">
      <Icon icon="ep:copy-document" />
    </ElButton>
    <CodeHighlight :options="{ language: data.lang, code: data.code }" />
  </Modal>
</template>
