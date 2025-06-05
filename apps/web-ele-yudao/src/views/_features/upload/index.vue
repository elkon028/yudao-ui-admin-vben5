<script setup lang="ts">
const modelValue = ref<string[]>([
  'http://test.yudao.iocoder.cn/20250605/avatar-2_1749099548448.jpg',
  'http://test.yudao.iocoder.cn/20250605/avatar-3_1749096326582.jpg',
])
const size = ref<number>(60)
const limit = ref<number>(2)
const disabled = ref(false)
const showFileList = ref(false)
const showDescription = ref(false)
const listType = ref<'picture' | 'picture-card' | 'text'>('picture-card')
</script>
<template>
  <PageLayout>
    <div class="flex size-full gap-4">
      <el-card class="flex-auto" header="上传组件">
        <ImageUpload
          v-model="modelValue"
          :list-type="listType"
          :limit="limit"
          :size="size"
          :disabled="disabled"
          :show-file-list="showFileList"
          :show-description="showDescription" />
      </el-card>
      <el-card class="w-1/2" header="选项">
        <el-form>
          <div class="grid grid-cols-2 gap-4">
            <el-form-item label="列表类型">
              <el-select v-model="listType">
                <el-option label="picture" value="picture" />
                <el-option label="picture-card" value="picture-card" />
                <el-option label="text" value="text" />
              </el-select>
            </el-form-item>
            <el-form-item label="上传数量">
              <el-input-number v-model="limit" :min="1" :max="10" :step="1" />
            </el-form-item>
          </div>
          <div class="grid grid-cols-3">
            <el-form-item label="是否禁用">
              <el-checkbox v-model="disabled" />
            </el-form-item>
            <el-form-item label="显示描述">
              <el-checkbox v-model="showDescription" />
            </el-form-item>
            <el-form-item label="显示上传文件列表">
              <el-checkbox v-model="showFileList" />
            </el-form-item>
          </div>
          <el-form-item label="控件大小">
            <el-slider v-model="size" :disabled="listType === 'text'" :step="10" :min="50" :max="300" show-stops />
          </el-form-item>
          <el-form-item label="modelValue">{{ modelValue }}</el-form-item>
        </el-form>
      </el-card>
    </div>
  </PageLayout>
</template>
