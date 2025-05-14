<script lang="ts" setup>
import { DictApi } from '#/api'
import { useGridTable } from '#/hooks/useGridTable'
import { DICT_TYPE } from '#/utils/dict'

const columns = [
  { title: '序号', type: 'seq', width: 50 },
  { field: 'name', title: '名称', align: 'left' },
  { field: 'type', title: '字典类型' },
  { field: 'status', title: '状态', align: 'center', slots: { default: 'status' } },
  { field: 'remark', title: '备注' },
  { field: 'createTime', title: '创建时间', formatter: 'formatDateTime' },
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
  formConfig: {
    fieldMappingTime: [['createTime', ['startTime', 'endTime'], 'YYYY-MM-DD 00:00:00']],
  },
  gridConfig: { columns },
  fetchDataApi: DictApi.getDictTypePage,
  formatFormValues: (formValues: Recordable) => {
    formValues.createTime = [formValues.startTime, formValues.endTime]
    delete formValues.startTime
    delete formValues.endTime
    return formValues
  },
})
</script>

<template>
  <PageLayout>
    <GridTable>
      <template #status="{ row }">
        <DictTag :type="DICT_TYPE.COMMON_STATUS" :value="row.status" />
      </template>
      <template #action>
        <ElButton type="primary" link>编辑</ElButton>
      </template>
    </GridTable>
  </PageLayout>
</template>
