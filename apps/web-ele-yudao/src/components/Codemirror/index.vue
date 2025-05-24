<script lang="ts" setup>
import { Codemirror } from 'vue-codemirror'

import { java } from '@codemirror/lang-java'
import { javascript } from '@codemirror/lang-javascript'
import { json } from '@codemirror/lang-json'
import { markdown } from '@codemirror/lang-markdown'
import { sql } from '@codemirror/lang-sql'
import { vue } from '@codemirror/lang-vue'
import { xml } from '@codemirror/lang-xml'
import { oneDark } from '@codemirror/theme-one-dark'

import { addUnit } from '#/utils'

interface Props {
  lang?: 'java' | 'javascript' | 'json' | 'markdown' | 'sql' | 'vue' | 'xml'
  width?: string
  height?: string
  disabled?: boolean
}

const { lang = 'json', width = '100%', height = '300', disabled = false } = defineProps<Props>()
const modelValue = defineModel<string>({ default: '' })

const rootStyle = computed(() => {
  return {
    width: addUnit(width),
    height: addUnit(height),
  }
})

const languageMap = { java, javascript, json, markdown, sql, vue, xml }

const extensions = [languageMap[lang]?.() || json(), oneDark]
</script>
<template>
  <Codemirror
    v-model="modelValue"
    :style="rootStyle"
    :auto-destroy="true"
    :tab-size="2"
    :disabled="disabled"
    :extensions="extensions"
    :indent-with-tab="true"
    :line-wrapping="true"
    :match-brackets="true"
    :style-active-line="true" />
</template>
