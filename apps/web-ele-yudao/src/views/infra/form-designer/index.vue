<script setup lang="ts">
import { ref } from 'vue'

import { useVbenModal } from '@vben/common-ui'

import FcDesigner from '@form-create/designer'
import { ElButton } from 'element-plus'

import { useFormCreateDesigner } from '#/components/FormCreate'

import CodePreview from './modules/code-preview.vue'

defineOptions({ name: 'InfraFormDesigner' })

const [CodePreviewModal, CodePreviewModalApi] = useVbenModal({
  connectedComponent: CodePreview,
  destroyOnClose: true,
})

const designer = ref() // 表单设计器

// 表单设计器配置
// TODO @puhui999：表单选择器，版本号从 package.json 拿到全局哈
const designerConfig = ref({
  switchType: [], // 是否可以切换组件类型,或者可以相互切换的字段
  autoActive: true, // 是否自动选中拖入的组件
  useTemplate: false, // 是否生成vue2语法的模板组件
  formOptions: {
    form: {
      labelWidth: '100px', // 设置默认的 label 宽度为 100px
    },
  }, // 定义表单配置默认值
  fieldReadonly: false, // 配置field是否可以编辑
  hiddenDragMenu: false, // 隐藏拖拽操作按钮
  hiddenDragBtn: false, // 隐藏拖拽按钮
  hiddenMenu: [], // 隐藏部分菜单
  hiddenItem: [], // 隐藏部分组件
  hiddenItemConfig: {}, // 隐藏组件的部分配置项
  disabledItemConfig: {}, // 禁用组件的部分配置项
  showSaveBtn: true, // 是否显示保存按钮
  showConfig: true, // 是否显示右侧的配置界面
  showBaseForm: true, // 是否显示组件的基础配置表单
  showControl: true, // 是否显示组件联动
  showPropsForm: true, // 是否显示组件的属性配置表单
  showEventForm: true, // 是否显示组件的事件配置表单
  showValidateForm: true, // 是否显示组件的验证配置表单
  showFormConfig: true, // 是否显示表单配置
  showInputData: true, // 是否显示录入按钮
  showJsonPreview: true, // 是否显示JSON预览
  showCustomProps: true, // 是否显示自定义属性
  showDevice: true, // 是否显示多端适配选项
  appendConfigData: [], // 定义渲染规则所需的formData
})

useFormCreateDesigner(designer) // 表单设计器增强

const onActionClick = (action: string) => {
  if (action === 'showJson') {
    CodePreviewModalApi.setData({ designer, type: 0, lang: 'json' }).open()
  } else if (action === 'showOption') {
    CodePreviewModalApi.setData({ designer, type: 1, lang: 'json' }).open()
  } else if (action === 'showTemplate') {
    CodePreviewModalApi.setData({ designer, type: 2, lang: 'xml' }).open()
  }
}

watchEffect(async () => {
  if (designer.value) {
    designer.value.$el.querySelector('a[target="_blank"][href="https://form-create.com/"]')?.remove()
  }
})
</script>

<template>
  <PageLayout>
    <FcDesigner ref="designer" class="fc-designer" :config="designerConfig">
      <template #handle>
        <ElButton size="small" type="primary" plain @click="onActionClick('showJson')"> 生成JSON </ElButton>
        <ElButton size="small" type="primary" plain @click="onActionClick('showOption')"> 生成Options </ElButton>
        <ElButton size="small" type="primary" plain @click="onActionClick('showTemplate')"> 生成组件 </ElButton>
      </template>
    </FcDesigner>

    <!-- 弹窗：预览 -->
    <CodePreviewModal />
  </PageLayout>
</template>
<style lang="scss" scoped>
// stylelint-disable-next-line
:deep(.el-main._fc-m-con) {
  padding: 12px 12px 0;
}
</style>
