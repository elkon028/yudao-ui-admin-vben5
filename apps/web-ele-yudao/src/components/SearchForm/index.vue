<script setup lang="ts">
import type { FormInstance } from 'element-plus'

import type { SearchFormProps } from './types'

import { addUnit, cn, getInsetStyle } from '#/utils'

const {
  gap = 16,
  padding = 16,
  marginBottom = 16,
  totalCols = 3,
  baseCount = 3,
  labelWidth = 80,
  columns = [],
  compact = false,
  reset = true,
  onSubmit = (data) => data,
} = defineProps<SearchFormProps>()

const emits = defineEmits(['ready', 'reset'])

const formRef = ref<FormInstance>()
const formValues = ref<Recordable>({})

const baseLine = columns.slice(0, baseCount)
const extendLine = columns.slice(baseCount)

const expanded = ref(false)
const containerRef = ref<HTMLDivElement>()

const computedRect = reactive({ maxHeight: 0, minHeight: 0 })

watchEffect(() => {
  if (containerRef.value) {
    const { paddingTop, paddingBottom } = getComputedStyle(containerRef.value)
    const { offsetHeight } = containerRef.value.firstElementChild! as HTMLElement
    computedRect.maxHeight = containerRef.value.scrollHeight
    computedRect.minHeight = offsetHeight + Number.parseInt(paddingTop) + Number.parseInt(paddingBottom)
  }
})

const extendEnabled = computed(() => {
  return extendLine.length > 0
})

const itemsStyle = computed(() => {
  if (compact) {
    return `grid-template-columns: repeat(${totalCols}, minmax(0, 1fr)) auto;`
  }
  return `grid-template-columns: repeat(${totalCols + 1}, minmax(0, 1fr));`
})

const formStyle = computed(() => {
  return {
    gap: addUnit(gap),
    padding: getInsetStyle(padding),
    marginBottom: addUnit(marginBottom),
    height: expanded.value && extendEnabled.value ? addUnit(computedRect.maxHeight) : addUnit(computedRect.minHeight),
  }
})

const onReset = () => {
  formValues.value = {}
  emits('reset', formValues.value)
}

onMounted(() => {
  emits('ready', formValues.value, formRef.value)
})
</script>
<template>
  <el-form ref="formRef" :model="formValues" :label-width="labelWidth">
    <div class="bg-card search-form transition-all duration-500" ref="containerRef" :style="formStyle">
      <div class="search-form--items" :style="itemsStyle">
        <template v-for="column in baseLine" :key="column.field">
          <el-form-item :label="column.label" :prop="column.field">
            <SearchFormColumn v-model="formValues[column.field]" :column="column" />
          </el-form-item>
        </template>
        <div class="search-form--actions flex items-center justify-end gap-4">
          <slot name="before-button"></slot>
          <el-button type="default" v-if="reset" @click="onReset()"> 重置 </el-button>
          <el-button type="primary" @click="onSubmit(formValues)">搜索</el-button>
          <slot name="after-button"></slot>
          <el-button class="!p-2" v-if="extendEnabled" title="展开更多条件" @click="expanded = !expanded">
            <Icon
              icon="solar:double-alt-arrow-right-line-duotone"
              width="20"
              height="20"
              :class="cn('transition-all duration-500', { 'rotate-90': expanded })" />
          </el-button>
        </div>
      </div>
      <Transition name="slide-up">
        <div class="search-form--items" :style="itemsStyle" v-if="expanded || computedRect.maxHeight === 0">
          <template v-for="column in extendLine" :key="column.field">
            <el-form-item :label="column.label" :prop="column.field">
              <SearchFormColumn v-model="formValues[column.field]" :column="column" />
            </el-form-item>
          </template>
        </div>
      </Transition>
    </div>
  </el-form>
</template>
<style lang="scss" scoped>
.search-form {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-bottom: 16px;
  overflow: hidden;

  .search-form--actions {
    :deep(.el-button) {
      margin-left: 0;
    }
  }

  .search-form--items {
    position: relative;
    display: grid;
    gap: 16px;
    align-items: center;

    :deep(.el-form-item) {
      margin-bottom: 0;
    }
  }
}
</style>
