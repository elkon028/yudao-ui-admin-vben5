<script lang="ts" setup>
import type { VxeTableGridOptions } from '#/adapter/vxe-table'

import { Page } from '@vben/common-ui'

import { DictApi } from '#/api'
import { useGridTable } from '#/hooks/useGridTable'
import { DICT_TYPE } from '#/utils/dict'

const columns: VxeTableGridOptions['columns'] = [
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

const GridTable = useGridTable({
  title: '字典列表',
  columns,
  formProps: {
    fieldMappingTime: [['createTime', ['startTime', 'endTime'], 'YYYY-MM-DD 00:00:00']],
  },
  fetchDataApi: DictApi.getDictTypePage,
  formatFormValues: (formValues: any) => {
    formValues.createTime = [formValues.startTime, formValues.endTime]
    delete formValues.startTime
    delete formValues.endTime
    return formValues
  },
})
</script>

<template>
  <Page auto-content-height>
    <GridTable>
      <template #status="{ row }">
        <DictTag :type="DICT_TYPE.COMMON_STATUS" :value="row.status" />
      </template>
      <template #action>
        <AButton type="link">编辑</AButton>
      </template>
    </GridTable>
  </Page>
</template>
