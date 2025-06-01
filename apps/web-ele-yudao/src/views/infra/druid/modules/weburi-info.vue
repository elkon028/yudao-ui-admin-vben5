<script lang="ts" setup>
import { InfraDruidApi } from '#/api'

import { useWebURIGridColumns } from '../data'

const [GridTable] = useGridTable({
  gridConfig: {
    showOverflow: true,
    columns: useWebURIGridColumns(),
    proxyConfig: {
      response: {
        list: 'data.Content',
      },
    },
    pagerConfig: {
      enabled: false,
    },
    expandConfig: {
      accordion: true,
      trigger: 'row',
    },
  },
  fetchDataApi: InfraDruidApi.getWebUriInfo,
})
</script>
<template>
  <GridTable>
    <template #expand_content="{ row }">
      <div class="bg-overlay p-1">
        <div class="bg-card p-4">
          <el-link type="primary" underline="never">
            <Icon icon="ep:copy-document" class="mr-1 size-[18px]" />
            <span>{{ row.URI }}</span>
          </el-link>
          <el-divider class="!my-2" />
          <div class="mt-2 flex items-center justify-around">
            <div>执行时间分布: {{ row.Histogram }}</div>
            <div>执行+RS时分布: {{ row.ExecuteAndResultHoldTimeHistogram }}</div>
            <div>读取行分布: {{ row.FetchRowCountHistogram }}</div>
            <div>更新行分布: {{ row.EffectedRowCountHistogram }}</div>
          </div>
        </div>
      </div>
    </template>
  </GridTable>
</template>
