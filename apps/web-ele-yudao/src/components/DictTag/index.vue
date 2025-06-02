<script lang="ts" setup>
import { useDictStore } from '#/store'
import { isBoolean, isNumber, isString, isValidColor } from '#/utils'

interface Props {
  type: string
  value?: any[] | boolean | number | string | undefined
  separator?: string
  gutter?: string
}

const { type, value, separator = ',', gutter = '3px' } = defineProps<Props>()

const dictStore = useDictStore()
const values: any = computed(() => {
  // 1. 是 Number 类型和 Boolean 类型的情况
  if (isNumber(value) || isBoolean(value)) {
    return [String(value)]
  }
  // 2. 是字符串（进一步判断是否有包含分隔符号 -> props.sepSymbol ）
  else if (isString(value)) {
    return value.split(separator)
  }
  // 3. 数组
  else if (Array.isArray(value)) {
    return value.map(String)
  }
  return []
})

const dictOptions = dictStore.getDictOptions(type)

const rootStyle = computed(() => {
  return {
    gap: gutter,
    display: 'inline-flex',
    justifyContent: 'center',
    alignItems: 'center',
  }
})
</script>
<template>
  <div class="dict-tag" :style="rootStyle">
    <template v-for="(dict, index) in dictOptions" :key="index">
      <el-tag
        v-if="values.includes(`${dict.value}`)"
        :type="dict?.colorType === 'default' ? 'primary' : dict?.colorType || undefined"
        :disable-transitions="false"
        :style="dict?.cssClass ? 'color: #fff' : ''"
        :color="dict?.cssClass && isValidColor(dict?.cssClass) ? dict?.cssClass : ''">
        {{ dict.label }}
      </el-tag>
    </template>
  </div>
</template>
