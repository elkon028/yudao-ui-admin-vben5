<script lang="ts" setup>
import BasicInfo from './modules/basic-info.vue'
import DataSourceInfo from './modules/data-source-info.vue'
import SqlMonitor from './modules/sql-monitor.vue'
import WebUriInfo from './modules/weburi-info.vue'

const activeName = ref('basic') // 当前激活的选项卡
</script>
<template>
  <PageLayout>
    <el-card class="size-full" shadow="never">
      <el-tabs v-model="activeName" class="tabs-scroll">
        <el-tab-pane label="Druid基本信息" name="basic" class="h-full">
          <BasicInfo v-if="activeName === 'basic'" />
        </el-tab-pane>
        <el-tab-pane label="数据源" name="datasource" class="h-full">
          <DataSourceInfo v-if="activeName === 'datasource'" />
        </el-tab-pane>
        <el-tab-pane label="SQL监控" name="sql" class="h-full">
          <SqlMonitor v-if="activeName === 'sql'" />
        </el-tab-pane>
        <el-tab-pane label="WebURI监控" name="weburi" class="h-full">
          <WebUriInfo v-if="activeName === 'weburi'" />
        </el-tab-pane>
      </el-tabs>
    </el-card>
  </PageLayout>
</template>
