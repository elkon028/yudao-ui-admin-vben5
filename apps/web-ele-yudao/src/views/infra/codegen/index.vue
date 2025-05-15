<script lang="ts" setup>
import { CodegenApi, DataSourceConfigApi } from '#/api'
import { useGridTable } from '#/hooks/useGridTable'

const formSchema = [
  {
    label: '表名称',
    component: 'Input',
    fieldName: 'tableName',
    componentProps: {
      placeholder: '模糊查询表名称',
    },
  },
  {
    label: '表描述',
    component: 'Input',
    fieldName: 'tableComment',
    componentProps: {
      placeholder: '模糊查询表描述',
    },
  },
]

const columns = [
  { title: '序号', type: 'seq', width: 50 },
  { title: '数据源', field: 'dataSource', align: 'left', slots: { default: 'dataSource' } },
  { field: 'tableName', title: '表名称' },
  { field: 'tableComment', title: '表描述' },
  { field: 'className', title: '实体' },
  { field: 'createTime', title: '创建时间', formatter: 'formatDateTime' },
  { field: 'updateTime', title: '更新时间', formatter: 'formatDateTime' },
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
  title: '表格标题',
  formConfig: {
    schema: formSchema,
  },
  gridConfig: { columns },
  fetchDataApi: CodegenApi.getCodegenTablePage,
})

// 数据源列表
const dataSource = ref<DataSourceConfigApi.DataSourceConfigVO[]>([])
onMounted(async () => {
  dataSource.value = await DataSourceConfigApi.getDataSourceConfigList()
})
</script>

<template>
  <PageLayout>
    <GridTable>
      <template #dataSource="{ row }">
        {{ dataSource.find((config) => config.id === row.dataSourceConfigId)?.name }}
      </template>
      <template #action>
        <el-button link type="primary">编辑</el-button>
      </template>
    </GridTable>
  </PageLayout>
</template>
