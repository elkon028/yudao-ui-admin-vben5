<script lang="ts" setup>
const content = ref('')
const disabled = ref(false)
const readonly = ref(false)
</script>
<template>
  <PageLayout>
    <div class="flex items-center gap-4">
      <el-input v-model="content" placeholder="请输入内容" />
      <el-switch
        v-model="disabled"
        inline-prompt
        size="large"
        active-text="启用"
        inactive-text="禁用"
        :active-value="false"
        :inactive-value="true" />
      <el-switch
        v-model="readonly"
        inline-prompt
        size="large"
        active-text="design"
        inactive-text="readonly"
        :active-value="false"
        :inactive-value="true" />
    </div>
    <Tinymce v-model="content" :readonly="readonly" :disabled="disabled" />
  </PageLayout>
</template>
