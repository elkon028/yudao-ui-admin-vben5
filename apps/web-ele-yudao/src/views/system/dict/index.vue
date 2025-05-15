<script lang="ts" setup>
import { DictApi } from '#/api'
import { useGridTable } from '#/hooks/useGridTable'
import { DICT_TYPE } from '#/utils/dict'

const columns = [
  { title: '序号', type: 'seq', width: 50 },
  { title: '字典编号', field: 'id', align: 'center' },
  { title: '状态', field: 'status', align: 'center', slots: { default: 'status' } },
  {
    field: 'action',
    fixed: 'right',
    align: 'center',
    slots: { default: 'action' },
    title: '操作',
    width: 100,
  },
]

const [GridTable] = useGridTable({
  title: '字典列表',
  gridConfig: { columns },
  fetchDataApi: DictApi.getDictTypePage,
})
</script>

<template>
  <PageLayout>
    <GridTable>
      <template #status="{ row }">
        <DictTag :type="DICT_TYPE.COMMON_STATUS" :value="row.status" />
      </template>
      <template #action>
        <el-button type="primary" link>编辑</el-button>
      </template>
    </GridTable>
  </PageLayout>
</template>
