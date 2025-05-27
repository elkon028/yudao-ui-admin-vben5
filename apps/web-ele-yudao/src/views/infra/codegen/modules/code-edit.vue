<script setup lang="ts">
import type { InfraCodegen } from '#/api'

import { useVbenModal } from '@vben/common-ui'

import { InfraCodegenApi } from '#/api'

import GenerationInfo from '../modules/generation-info.vue'
import BasicInfo from './basic-info.vue'
import ColumnInfo from './column-info.vue'

const emits = defineEmits(['success'])

const message = useMessage()

const currentStep = ref(0)
const basicInfoRef = ref<InstanceType<typeof BasicInfo>>()
const columnInfoRef = ref<InstanceType<typeof ColumnInfo>>()
const generateInfoRef = ref<InstanceType<typeof GenerationInfo>>()

const formData = ref<InfraCodegen.CodegenDetail>({
  table: {} as InfraCodegen.CodegenTable,
  columns: [],
})

/** 模态框实例 */
const [Modal, ModalApi] = useVbenModal({
  draggable: true,
  fullscreen: true,
  confirmText: '保存',
  onOpened: async () => {
    try {
      ModalApi.lock()
      const { id } = ModalApi.getData<InfraCodegen.CodegenTable>()
      formData.value = await InfraCodegenApi.getCodegenTable(id)
    } finally {
      ModalApi.unlock()
    }
  },
  onConfirm: async () => {
    // 表单验证
    const basicInfoValid = await basicInfoRef.value?.validate()
    if (!basicInfoValid) {
      currentStep.value = 0
      return message.warning('保存失败，原因：基本信息表单校验失败请检查！！！')
    }
    const generateInfoValid = await generateInfoRef.value?.validate()
    if (!generateInfoValid) {
      currentStep.value = 2
      return message.warning('保存失败，原因：生成信息表单校验失败请检查！！！')
    }

    try {
      ModalApi.lock()
      // 拼接相关信息
      const basicInfo = await basicInfoRef.value?.getValues()
      const columns = columnInfoRef.value?.getData() || unref(formData).columns
      const generateInfo = await generateInfoRef.value?.getValues()
      await InfraCodegenApi.updateCodegenTable({
        table: { ...unref(formData).table, ...basicInfo, ...generateInfo },
        columns,
      })
      message.success('保存成功')
      emits('success')
      ModalApi.close()
    } finally {
      ModalApi.unlock()
    }
  },
})

const setps = [
  { value: 0, title: '基本信息', icon: 'carbon:ibm-cloud-bare-metal-server' },
  { value: 1, title: '字段设置', icon: 'carbon:table-split' },
  { value: 2, title: '生成配置', icon: 'carbon:ibm-engineering-systems-design-rhapsody' },
]

const next = () => {
  currentStep.value += 1
  if (currentStep.value > 2) {
    currentStep.value = 0
  }
}
</script>
<template>
  <Modal :title="$t('ui.actionTitle.edit', ['代码生成'])" class="size-[80%]" content-class="p-0">
    <el-container class="compact">
      <el-header class="!pt-4">
        <el-steps :active="currentStep" align-center>
          <el-step v-for="step in setps" :key="step.value">
            <template #icon>
              <el-button circle @click="currentStep = step.value" :type="currentStep === step.value ? 'primary' : ''">
                <Icon :icon="step.icon" class="text-lg" />
              </el-button>
            </template>
            <template #title>
              <span class="text-base">{{ step.title }}</span>
            </template>
          </el-step>
        </el-steps>
      </el-header>
      <el-main>
        <!-- 根据当前步骤显示对应的组件 -->
        <BasicInfo v-show="currentStep === 0" ref="basicInfoRef" :table="formData.table" />
        <ColumnInfo v-show="currentStep === 1" ref="columnInfoRef" :columns="formData.columns" />
        <GenerationInfo
          v-show="currentStep === 2"
          ref="generateInfoRef"
          :table="formData.table"
          :columns="formData.columns" />
      </el-main>
    </el-container>
    <template #center-footer>
      <el-button @click="next()">
        {{ currentStep >= 2 ? '返回' : '下一步' }}
      </el-button>
    </template>
  </Modal>
</template>
