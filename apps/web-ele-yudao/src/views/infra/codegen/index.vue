<script lang="ts" setup>
import { useAccess } from '@vben/access'

import { CodegenApi, DataSourceConfigApi } from '#/api'
import { useGridTable } from '#/hooks/useGridTable'

const { hasAccessByCodes } = useAccess()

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
  {
    label: '创建时间',
    component: 'DatePicker',
    fieldName: 'createTime',
    componentProps: {
      type: 'daterange',
    },
  },
]

const columns = [
  { title: '序号', type: 'seq', width: 50 },
  { title: '数据源', field: 'dataSource', align: 'left', slots: { default: 'dataSource' } },
  { title: '表名称', field: 'tableName' },
  { title: '表描述', field: 'tableComment' },
  { title: '实体', field: 'className' },
  { title: '创建时间', field: 'createTime', formatter: 'formatDateTime' },
  { title: '更新时间', field: 'updateTime', formatter: 'formatDateTime' },
  {
    title: '操作',
    field: 'action',
    fixed: 'right',
    align: 'center',
    slots: { default: 'action' },
  },
]

const [GridTable, GridApi] = useGridTable({
  title: '表列表',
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

const handleCommand = async (command: string, row: Recordable) => {
  if (command === 'update') {
    console.log(GridApi, row)
  }
}
</script>

<template>
  <PageLayout>
    <GridTable>
      <template #dataSource="{ row }">
        {{ dataSource.find((config) => config.id === row.dataSourceConfigId)?.name }}
      </template>
      <template #action="{ row }">
        <el-button type="primary" link v-access:code="['infra:codegen:update']">
          <Icon icon="ep:edit" />
          <span>修改</span>
        </el-button>
        <el-dropdown
          trigger="click"
          @command="(command) => handleCommand(command, row)"
          v-access:code="[
            'infra:codegen:preview',
            'infra:codegen:update',
            'infra:codegen:delete',
            'infra:codegen:download',
          ]">
          <el-button type="primary" link>
            <Icon icon="ep:d-arrow-right" />
            <span>更多</span>
          </el-button>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="delete" v-if="hasAccessByCodes(['infra:codegen:delete'])">
                <Icon icon="ep:delete" />
                <span>删除</span>
              </el-dropdown-item>
              <el-dropdown-item command="preview" v-if="hasAccessByCodes(['infra:codegen:preview'])">
                <Icon icon="carbon:content-view" />
                <span>预览</span>
              </el-dropdown-item>
              <el-dropdown-item command="aync" v-if="hasAccessByCodes(['infra:codegen:update'])">
                <Icon icon="carbon:async" />
                <span>同步</span>
              </el-dropdown-item>
              <el-dropdown-item command="download" v-if="hasAccessByCodes(['infra:codegen:download'])">
                <Icon icon="carbon:download" />
                <span>生成代码</span>
              </el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </template>
    </GridTable>
  </PageLayout>
</template>
