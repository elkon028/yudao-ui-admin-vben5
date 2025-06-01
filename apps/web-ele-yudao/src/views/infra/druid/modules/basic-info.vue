<script lang="ts" setup>
import { InfraDruidApi } from '#/api'

const loading = ref(true) // 是否加载中

const basicInfo = ref<Recordable>({ JavaClassPath: '' }) // Druid基本信息
/** 初始化 */
onMounted(async () => {
  try {
    loading.value = true
    const { data: basicData } = await InfraDruidApi.getBasicInfo()
    basicInfo.value = basicData.Content
  } finally {
    loading.value = false
  }
})
</script>
<template>
  <div class="flex size-full flex-col gap-4" v-loading="loading">
    <el-descriptions :column="5" size="small" border class="mt-4" label-width="100px">
      <el-descriptions-item label="启动时间" label-align="right" align="center">
        {{ basicInfo.StartTime }}
      </el-descriptions-item>
      <el-descriptions-item label="版本" label-align="right" align="center">
        {{ basicInfo.Version }}
      </el-descriptions-item>
      <el-descriptions-item label="Java版本" label-align="right" align="center">
        {{ basicInfo.JavaVersion }}
      </el-descriptions-item>
      <el-descriptions-item label="允许重置" label-align="right" align="center">
        {{ basicInfo.ResetEnable }}
      </el-descriptions-item>
      <el-descriptions-item label="重置次数" label-align="right" align="center">
        {{ basicInfo.ResetCount }}
      </el-descriptions-item>
      <el-descriptions-item label="JVM名称" label-align="right" align="center" :span="2">
        {{ basicInfo.JavaVMName }}
      </el-descriptions-item>
      <el-descriptions-item label="驱动" label-align="right" align="center" :span="3">
        {{ basicInfo.Drivers }}
      </el-descriptions-item>
    </el-descriptions>
    <Titlebar title="classpath路径" />
    <el-card class="min-h-0 flex-1 text-sm" shadow="never">
      <el-scrollbar>
        <template v-for="path in basicInfo.JavaClassPath.split(':')" :key="path">
          <div>{{ path }}</div>
        </template>
      </el-scrollbar>
    </el-card>
  </div>
</template>
