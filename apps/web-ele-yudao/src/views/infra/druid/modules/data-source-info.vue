<script lang="ts" setup>
import { InfraDruidApi } from '#/api'

import { DataSourceDict } from '../data'

const loading = ref(true) // 是否加载中

const dataSourceInfo = ref<Recordable>({}) // 数据源信息
/** 初始化 */
onMounted(async () => {
  try {
    loading.value = true
    const { data: dataSourceData } = await InfraDruidApi.getDataSourceInfo()
    dataSourceInfo.value = dataSourceData.Content
  } finally {
    loading.value = false
  }
})
</script>
<template>
  <div class="flex size-full flex-col gap-4" v-loading="loading">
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
                Array.isArray(dataSourceInfo[property]) ? dataSourceInfo[property].join(', ') : dataSourceInfo[property]
              }}
            </el-descriptions-item>
          </template>
        </el-descriptions>
      </el-scrollbar>
    </div>
  </div>
</template>
