<script lang="ts" setup>
import type { InfraCodegen } from '#/api'

import { computed, ref, watch } from 'vue'

import { useVbenForm } from '#/adapter/form'
import { InfraCodegenApi } from '#/api'
import { InfraCodegenTemplateTypeEnum, isEmpty } from '#/utils'

import {
  useGenerationInfoBaseFormSchema,
  useGenerationInfoSubTableFormSchema,
  useGenerationInfoTreeFormSchema,
} from '../data'

const props = defineProps<{
  columns?: InfraCodegen.CodegenColumn[]
  table?: InfraCodegen.CodegenTable
}>()

const tables = ref<InfraCodegen.CodegenTable[]>([])

/** 计算当前模板类型 */
const currentTemplateType = ref<number>()
const isTreeTable = computed(() => currentTemplateType.value === InfraCodegenTemplateTypeEnum.TREE)
const isSubTable = computed(() => currentTemplateType.value === InfraCodegenTemplateTypeEnum.SUB)

/** 基础表单实例 */
const [BaseForm, BaseFormApi] = useVbenForm({
  wrapperClass: 'grid grid-cols-1 md:grid-cols-2', // 配置表单布局为两列
  layout: 'horizontal',
  showDefaultActions: false,
  commonConfig: {
    componentProps: {
      clearable: true,
      showWordLimit: true,
    },
  },
  schema: useGenerationInfoBaseFormSchema(),
  handleValuesChange: (values) => {
    // 监听模板类型变化
    if (values.templateType !== undefined && values.templateType !== currentTemplateType.value) {
      currentTemplateType.value = values.templateType
    }
  },
})

/** 树表信息表单实例 */
const [TreeForm, TreeFormApi] = useVbenForm({
  wrapperClass: 'grid grid-cols-1 md:grid-cols-2', // 配置表单布局为两列
  layout: 'horizontal',
  showDefaultActions: false,
  schema: [],
  commonConfig: {
    componentProps: {
      clearable: true,
      showWordLimit: true,
    },
  },
})

/** 主子表信息表单实例 */
const [SubForm, SubFormApi] = useVbenForm({
  wrapperClass: 'grid grid-cols-1 md:grid-cols-2', // 配置表单布局为两列
  layout: 'horizontal',
  showDefaultActions: false,
  schema: [],
  commonConfig: {
    labelWidth: 130,
    componentProps: {
      clearable: true,
      showWordLimit: true,
    },
  },
})

/** 更新树表信息表单 schema */
function updateTreeSchema(): void {
  TreeFormApi.setState({
    schema: useGenerationInfoTreeFormSchema(props.columns),
  })
}

/** 更新主子表信息表单 schema */
function updateSubSchema(): void {
  SubFormApi.setState({
    schema: useGenerationInfoSubTableFormSchema(props.columns, tables.value),
  })
}

/** 获取合并的表单值 */
async function getAllFormValues(): Promise<Record<string, any>> {
  // 基础表单值
  const baseValues = await BaseFormApi.getValues()
  // 根据模板类型获取对应的额外表单值
  let extraValues = {}
  if (isTreeTable.value) {
    extraValues = await TreeFormApi.getValues()
  } else if (isSubTable.value) {
    extraValues = await SubFormApi.getValues()
  }
  // 合并表单值
  return { ...baseValues, ...extraValues }
}

/** 验证所有表单 */
async function validateAllForms() {
  // 验证基础表单
  const { valid: baseFormValid } = await BaseFormApi.validate()
  // 根据模板类型验证对应的额外表单
  let extraValid = true
  if (isTreeTable.value) {
    const { valid: treeFormValid } = await TreeFormApi.validate()
    extraValid = treeFormValid
  } else if (isSubTable.value) {
    const { valid: subFormValid } = await SubFormApi.validate()
    extraValid = subFormValid
  }
  return baseFormValid && extraValid
}

/** 设置表单值 */
function setAllFormValues(values: Record<string, any>): void {
  if (!values) return

  // 记录模板类型
  currentTemplateType.value = values.templateType

  // 设置基础表单值
  BaseFormApi.setValues(values)
  // 根据模板类型设置对应的额外表单值
  if (isTreeTable.value) {
    TreeFormApi.setValues(values)
  } else if (isSubTable.value) {
    SubFormApi.setValues(values)
  }
}

/** 监听表格数据变化 */
watch(
  () => props.table,
  async (val) => {
    if (!val || isEmpty(val)) return

    const table = val as InfraCodegen.CodegenTable
    // 初始化树表的 schema
    updateTreeSchema()
    // 设置表单值
    setAllFormValues(table)
    // 获取表数据，用于主子表选择
    const dataSourceConfigId = table.dataSourceConfigId
    if (dataSourceConfigId === undefined) return
    tables.value = await InfraCodegenApi.getCodegenTableList(dataSourceConfigId)
    // 初始化子表 schema
    updateSubSchema()
  },
  { immediate: true },
)

/** 暴露出表单校验方法和表单值获取方法 */
defineExpose({
  validate: validateAllForms,
  getValues: getAllFormValues,
})
</script>

<template>
  <div class="flex justify-center">
    <el-space fill wrap class="w-[850px]">
      <el-card>
        <!-- 基础表单 -->
        <Titlebar title="常规信息" class="pb-4" />
        <BaseForm />
      </el-card>
      <el-card v-if="isTreeTable">
        <!-- 树表信息表单 -->
        <Titlebar title="树表信息" class="pb-4" />
        <TreeForm />
      </el-card>
      <el-card v-if="isSubTable">
        <!-- 主子表信息表单 -->
        <Titlebar title="主子表信息" class="pb-4" />
        <SubForm />
      </el-card>
    </el-space>
  </div>
</template>
