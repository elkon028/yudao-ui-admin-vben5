<script lang="ts" setup>
import type { InfraCodegen } from '#/api/infra/codegen'

import { useVbenForm } from '#/adapter/form'

import { useBasicInfoFormSchema } from '../data'

const props = defineProps<{ table: InfraCodegen.CodegenTable }>()

/** 表单实例 */
const [Form, FormApi] = useVbenForm({
  commonConfig: {
    componentProps: {
      clearable: true,
      showWordLimit: true,
    },
  },
  schema: useBasicInfoFormSchema(),
  layout: 'horizontal',
  showDefaultActions: false,
})

/** 动态更新表单值 */
watch(
  () => props.table,
  (table: any) => {
    if (!table) return
    FormApi.setValues(table)
  },
  { immediate: true },
)

/** 暴露出表单校验方法和表单值获取方法 */
defineExpose({
  validate: async () => {
    const { valid } = await FormApi.validate()
    return valid
  },
  getValues: FormApi.getValues,
})
</script>
<template>
  <el-row :gutter="20" class="mt-20">
    <el-col :span="8" :offset="8">
      <el-card>
        <Titlebar title="基础信息" class="pb-4" />
        <Form />
      </el-card>
    </el-col>
  </el-row>
</template>
