<script lang="ts" setup>
import { InfraDruidApi } from '#/api'

import { DataSourceDict } from './data'
import SqlMonitor from './modules/sql-monitor.vue'

const loading = ref(true) // 是否加载中
const activeName = ref('basic') // 当前激活的选项卡

const basicInfo = ref<Recordable>({ JavaClassPath: '' }) // Druid基本信息
const dataSourceInfo = ref<Recordable>({}) // 数据源信息
/** 初始化 */
onMounted(async () => {
  try {
    loading.value = true

    const [{ data: basicData }, { data: dataSourceData }] = await Promise.all([
      InfraDruidApi.getBasicInfo(),
      InfraDruidApi.getDataSourceInfo(),
    ])

    basicInfo.value = basicData.Content
    dataSourceInfo.value = dataSourceData.Content[0] || {}
  } finally {
    loading.value = false
  }
})
</script>
<template>
  <PageLayout v-loading="loading">
    <el-card class="size-full" shadow="never">
      <el-tabs v-model="activeName" class="tabs-scroll">
        <el-tab-pane label="Druid基本信息" name="basic" class="h-full">
          <div class="flex size-full flex-col gap-4">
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
        </el-tab-pane>
        <el-tab-pane label="数据源" name="datasource" class="h-full">
          <div class="flex size-full flex-col gap-4">
            <div class="mt-4">
              <el-tag type="danger">(*) property for user to setup 供用户设置的属性</el-tag>
            </div>
            <div class="min-h-0 flex-1 text-sm">
              <el-scrollbar>
                <el-descriptions :column="2" size="small" border label-width="300px" class="mr-4">
                  <template v-for="(conf, property) in DataSourceDict" :key="property">
                    <el-descriptions-item
                      label-align="right"
                      class-name="break-all min-w-[380px]"
                      :span="['URL'].includes(String(property)) ? 5 : undefined">
                      <template #label>
                        <div class="flex items-center justify-end gap-2">
                          <span v-if="conf.asterisk" class="text-red-400">*</span>
                          <span>{{ DataSourceDict[String(property)].label }}</span>
                        </div>
                      </template>
                      {{
                        Array.isArray(dataSourceInfo[property])
                          ? dataSourceInfo[property].join(', ')
                          : dataSourceInfo[property]
                      }}
                    </el-descriptions-item>
                  </template>
                </el-descriptions>
              </el-scrollbar>
            </div>
          </div>
        </el-tab-pane>
        <el-tab-pane label="SQL监控" name="sql" class="h-full">
          <SqlMonitor v-if="activeName === 'sql'" />
        </el-tab-pane>
      </el-tabs>
    </el-card>
  </PageLayout>
</template>
