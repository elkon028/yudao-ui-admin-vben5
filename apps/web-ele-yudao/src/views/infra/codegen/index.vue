<script lang="ts" setup>
import { useAccess } from '@vben/access'

import { InfraCodegenApi, InfraDataSourceConfigApi } from '#/api'
import { useGridTable } from '#/hooks/useGridTable'

import { formColumns, gridColumns } from './data'

const { hasAccessByCodes } = useAccess()

const [GridTable, GridApi, SearchForm, formValues] = useGridTable({
  title: '表列表',
  formConfig: {
    columns: formColumns,
    onSubmit: () => {
      GridApi.reload(formValues.value)
    },
  },
  gridConfig: { columns: gridColumns },
  fetchDataApi: InfraCodegenApi.getCodegenTablePage,
})

// 数据源列表
const dataSource = ref<InfraDataSourceConfigApi.InfraDataSourceConfigApi.DataSourceConfig[]>([])
onMounted(async () => {
  dataSource.value = await InfraDataSourceConfigApi.getDataSourceConfigList()
})

const handleCommand = async (command: string, row: Recordable) => {
  if (command === 'update') {
    console.log(GridApi, row)
  }
}
</script>

<template>
  <PageLayout>
    <template #header>
      <SearchForm />
    </template>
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
