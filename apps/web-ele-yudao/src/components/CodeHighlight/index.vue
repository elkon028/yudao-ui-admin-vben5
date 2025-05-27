<script setup lang="ts">
import hljs from 'highlight.js/lib/core'
import java from 'highlight.js/lib/languages/java'
import javascript from 'highlight.js/lib/languages/javascript'
import json from 'highlight.js/lib/languages/json'
import sql from 'highlight.js/lib/languages/sql'
import typescript from 'highlight.js/lib/languages/typescript'
import xml from 'highlight.js/lib/languages/xml'

import { isString } from '#/utils'

interface Props {
  options: {
    language?: string
    code: string
  }
}

const { options } = defineProps<Props>()

/** 注册代码高亮语言 */
hljs.registerLanguage('java', java)
hljs.registerLanguage('xml', xml)
hljs.registerLanguage('html', xml)
hljs.registerLanguage('vue', xml)
hljs.registerLanguage('sql', sql)
hljs.registerLanguage('json', json)
hljs.registerLanguage('javascript', javascript)
hljs.registerLanguage('typescript', typescript)

const content = computed(() => {
  const { language = 'javascript', code = '' } = options

  const trimmedCode = isString(code) ? code.trimStart() : JSON.stringify(code, null, 2)

  return hljs.highlight(trimmedCode, { language }).value
})
</script>
<template>
  <ElScrollbar>
    <pre class="bg-gray-50 p-4 text-gray-800 dark:bg-gray-800 dark:text-gray-200">
      <code v-html="content" :class="`code-highlight language-${options.language}`"></code>
    </pre>
  </ElScrollbar>
</template>
