<script setup lang="ts">
import type { FormInstance } from 'element-plus'

import type { SearchFormProps } from './types'

import { addUnit, cn } from '#/utils'

const {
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
const containerHeight = ref(0)

watchEffect(() => {
  if (containerRef.value) {
    containerHeight.value = containerRef.value.scrollHeight
  }
})

const extendEnabled = computed(() => {
  return extendLine.length > 0
})

const itemsClass = computed(() => {
  return `grid-cols-${totalCols + 1}`
})

const actionsClass = computed(() => {
  return `col-span-${totalCols + 1 - baseLine.length}`
})

const formStyle = computed(() => {
  return {
    height: expanded.value && extendEnabled.value ? addUnit(containerHeight.value) : addUnit(64),
    gap: compact ? '12px' : '16px',
    padding: compact ? '12px' : '16px',
    marginBottom: compact ? '0' : '16px',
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
      <div class="search-form--items" :class="itemsClass">
        <template v-for="column in baseLine" :key="column.field">
          <el-form-item :label="column.label" :prop="column.field">
            <SearchFormColumn v-model="formValues[column.field]" :column="column" />
          </el-form-item>
        </template>
        <div class="search-form--actions flex items-center justify-end gap-4" :class="actionsClass">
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
        <div class="search-form--items" :class="itemsClass" v-if="expanded || containerHeight === 0">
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
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 16px;
  margin-bottom: 16px;
  overflow: hidden;

  .search-form--actions {
    :deep(.el-button) {
      margin-left: 0;
    }
  }

  .search-form--items {
    display: grid;
    gap: 16px;
    align-items: center;

    :deep(.el-form-item) {
      margin-bottom: 0;
    }
  }
}
</style>
