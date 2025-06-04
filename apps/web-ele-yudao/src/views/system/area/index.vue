<script lang="ts" setup>
import { SystemAreaApi } from '#/api'
import { IPv4Schema } from '#/utils/validate'

import { useMainGridColumns } from './data'

const message = useMessage()

const formValues = ref<Partial<Recordable>>({})

const onActionClick = async (command: string) => {
  try {
    if (command === 'search') {
      const result = IPv4Schema.safeParse(formValues.value.ip)
      if (result.success) {
        GridApi.setLoading(true)
        formValues.value.result = await SystemAreaApi.getAreaByIp(formValues.value.ip)
      } else {
        message.error(result.error.issues[0]?.message!)
      }
    } else if (command === 'clear') {
      formValues.value = {}
    }
  } finally {
    GridApi.setLoading(false)
  }
}

const [GridTable, GridApi] = useGridTable({
  gridConfig: {
    stripe: false,
    keepSource: true,
    columns: useMainGridColumns(),
    treeConfig: {
      rowField: 'id',
      trigger: 'cell',
      transform: false,
      reserve: true,
      accordion: true,
    },
    cellConfig: {
      height: 40,
    },
    virtualYConfig: {
      enabled: true,
      gt: 0,
    },
    rowConfig: {
      keyField: 'id',
    },
    pagerConfig: {
      enabled: false,
    },
  },
  fetchDataApi: SystemAreaApi.getAreaTree,
})
</script>
<template>
  <PageLayout>
    <GridTable>
      <template #toolbar-actions>
        <div class="flex w-full items-center gap-4">
          <el-input
            v-model="formValues.ip"
            class="!w-[300px]"
            clearable
            placeholder="IP查询"
            @clear="onActionClick('clear')">
            <template #prefix>
              <Icon icon="carbon:search" />
            </template>
            <template #append>
              <el-button type="primary" @click="onActionClick('search')">
                <Icon icon="carbon:navaid-military-civil" />
              </el-button>
            </template>
          </el-input>
          <div class="flex-1">{{ formValues.result }}</div>
        </div>
      </template>
    </GridTable>
  </PageLayout>
</template>
