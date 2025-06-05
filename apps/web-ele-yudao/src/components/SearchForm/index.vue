<script setup lang="ts">
import type { FormInstance } from 'element-plus'

import type { SearchFormProps } from './types'

import { addUnit, cn, getInsetStyle } from '#/utils'

const {
  gap = 16,
  padding = 16,
  totalCols = 4,
  labelWidth = 80,
  marginBottom = 16,
  schemas = [],
  border = false,
  compact = false,
  reset = true,
  onSubmit = (data) => data,
} = defineProps<SearchFormProps>()

const emits = defineEmits(['ready', 'reset'])

const formRef = ref<FormInstance>()
const formValues = ref<Recordable>({})

const baseLine = schemas.slice(0, Math.max(totalCols - 1, 1))
const extendLine = schemas.slice(Math.max(totalCols - 1, 1))

const expanded = ref(false)
const containerRef = ref<HTMLDivElement>()
const computedRect = reactive({ maxHeight: 0, minHeight: 0, itemWidth: 0 })

watchEffect(() => {
  if (containerRef.value) {
    const { paddingTop, paddingBottom } = getComputedStyle(containerRef.value)
    const { offsetWidth, offsetHeight } = containerRef.value.firstElementChild!.firstElementChild! as HTMLElement
    computedRect.maxHeight = containerRef.value.scrollHeight
    computedRect.minHeight = offsetHeight + Number.parseInt(paddingTop) + Number.parseInt(paddingBottom)
    /**
     *  展开行的表单项宽度 = 第一行的表单项宽度，而非自动计算
     *  - 当 compact 为 true 时，操作栏宽度为 auto
     *  - 此时展开行的表单项宽度如果按 cols 计算，会导致与第一行的表单项宽度不一致
     */
    computedRect.itemWidth = offsetWidth
  }
})

const extendEnabled = computed(() => {
  return extendLine.length > 0
})

const lineStyle = computed(() => {
  const cols = Math.max(totalCols, 1)
  const result = {
    first: {
      gap: addUnit(gap),
      gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
    },
    gutter: { gap: addUnit(gap) },
  }
  if (compact && cols > 1) {
    result.first.gridTemplateColumns = `repeat(${cols - 1}, minmax(0, 1fr)) auto`
  }
  return result
})

const formStyle = computed(() => {
  return {
    gap: addUnit(gap),
    padding: getInsetStyle(padding),
    marginBottom: addUnit(marginBottom),
    borderBottom: border ? '1px solid hsl(var(--border))' : 'none',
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
    <div class="bg-card search-form rounded-md transition-all duration-500" ref="containerRef" :style="formStyle">
      <div class="search-form--items" :style="lineStyle.first">
        <template v-for="column in baseLine" :key="column.field">
          <el-form-item :label="column.label" :prop="column.field">
            <SearchFormColumn v-model="formValues[column.field]" :column="column" />
          </el-form-item>
        </template>
        <template v-for="i in Math.max(totalCols, 1) - baseLine.length - 1" :key="i">
          <div :i="i"></div>
        </template>
        <div class="search-form--actions flex items-center justify-end gap-4" :style="lineStyle.gutter">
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
        <!-- 展开行 computedRect.maxHeight === 0 时，表示未计算高度前先显示元素，以便计算总高度 -->
        <div class="search-form--expand" :style="lineStyle.gutter" v-if="expanded || computedRect.maxHeight === 0">
          <template v-for="(column, index) in extendLine" :key="column.field">
            <el-form-item
              :label="column.label"
              :prop="column.field"
              :style="{ width: addUnit(computedRect.itemWidth) }">
              <SearchFormColumn v-model="formValues[column.field]" :column="column" />
            </el-form-item>
            <template v-if="compact && index && (index + 1) % (Math.max(totalCols, 1) - 1) === 0">
              <el-form-item />
            </template>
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

  :deep(.el-form-item) {
    min-width: 0;
    margin-bottom: 0;
  }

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
  }

  .search-form--expand {
    display: flex;
    flex-wrap: wrap;
    gap: 16px;
    align-items: center;
  }
}
</style>
