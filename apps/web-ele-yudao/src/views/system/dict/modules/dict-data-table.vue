<script lang="ts" setup>
import type { SystemDictData } from '#/api'

import { SystemDictDataApi } from '#/api'
import { useGridTable } from '#/hooks/useGridTable'
import { $t } from '#/locales'
import { CommonStatusEnum } from '#/utils'

import { useDataGridColumns } from '../data'

interface Props {
  dictType: string
  expandTarget: HTMLElement
}

const { dictType = '', expandTarget } = defineProps<Props>()
const emits = defineEmits(['contract'])

const message = useMessage()
/** 过滤条件 */
const filterText = ref('')
const cacheData = ref<any[]>()

const rowElement = ref<HTMLTableRowElement>()

const onActionClick = async (command: string, row?: SystemDictData.DictData) => {
  try {
    if (command === 'filter') {
      if (!cacheData.value) {
        cacheData.value = GridApi.grid.getData()
      }
      const data = cacheData.value
      GridApi.grid.reloadData(
        data.filter((item) => item.label.toLowerCase().includes((filterText.value || '').toLowerCase())),
      )
    } else if (command === 'create') {
      const { row } = await GridApi.grid.insert({
        dictType,
        label: '',
        value: '',
        sort: 0,
        colorType: '',
        cssClass: '',
        remark: '',
        status: CommonStatusEnum.ENABLE,
      })
      GridApi.grid.setEditRow(row)
    } else if (command === 'update') {
      row?.id ? await SystemDictDataApi.updateDictData(row!) : await SystemDictDataApi.createDictData(row!)
      GridApi.reload()
      message.success($t('ui.actionMessage.operationSuccess'))
    } else if (command === 'delete') {
      await message.delConfirm($t('ui.actionMessage.deleteConfirm', [row?.label]))
      await SystemDictDataApi.deleteDictData(row!.id!)
      GridApi.reload()
      message.success($t('ui.actionMessage.operationSuccess'))
    } else if (command === 'contract') {
      rowElement.value = undefined
      setTimeout(() => {
        emits('contract')
      }, 300)
    }
  } catch {
    //
  } finally {
    //
  }
}

const [GridTable, GridApi] = useGridTable({
  title: '字典数据列表',
  params: { dictType, pageSize: 100 },

  gridConfig: {
    keepSource: true,
    columns: useDataGridColumns(onActionClick),
    mouseConfig: {
      selected: false,
    },
    pagerConfig: {
      enabled: false,
    },
    proxyConfig: {
      response: {
        list: 'list',
      },
    },
    editConfig: {
      trigger: 'click',
      mode: 'row',
      showStatus: true,
      showAsterisk: true,
      autoClear: false,
    },
    editRules: {
      label: [{ required: true, message: '必须填写' }],
      value: [{ required: true, message: '必须填写' }],
      sort: [{ required: true, message: '必须填写' }],
    },
    toolbarConfig: {
      zoom: false, // 是否缩放
      resizable: false,
      refresh: true, // 是否刷新
      search: false, // 是否显示搜索
      custom: false, // 是否自定义配置
      import: false, // 是否导入
      export: false, // 是否导出
      print: false, // 是否打印
    },
  },

  fetchDataApi: SystemDictDataApi.getDictDataPage,
})

onMounted(async () => {
  await nextTick()
  rowElement.value = expandTarget.closest('tr')!
  const body: HTMLDivElement = rowElement.value.closest('.vxe-table--body-inner-wrapper')!
  const { height } = useElementSize(body)

  rowElement.value.style.setProperty('top', '0')
  rowElement.value.style.setProperty('z-index', '1')
  rowElement.value.style.setProperty('position', 'sticky')
  rowElement.value.style.setProperty('background-color', 'hsl(var(--card))')

  watchEffect(() => {
    GridApi.setGridOptions({ height: height.value - 40 })
  })
})

onUnmounted(() => {
  if (rowElement.value) {
    rowElement.value.style.removeProperty('top')
    rowElement.value.style.removeProperty('z-index')
    rowElement.value.style.removeProperty('position')
    rowElement.value.style.removeProperty('background-color')
  }
})
</script>
<template>
  <Transition name="slide-scale" :duration="550">
    <div v-if="rowElement" class="sticky-row-container">
      <el-button link type="primary" class="contract-button" @click="onActionClick('contract')">
        <Icon
          icon="ep:circle-close"
          width="32"
          height="32"
          class="rotate-0 scale-100 transition-all duration-300 hover:rotate-180 hover:scale-110" />
      </el-button>
      <GridTable class="bg-overlay pt-2">
        <template #toolbar-actions>
          <div>
            <el-input v-model="filterText" clearable placeholder="过滤字典标签" @input="onActionClick('filter')" />
          </div>
        </template>
        <template #toolbar-tools>
          <el-button round type="primary" v-access:code="['system:dict:create']" @click="onActionClick('create')">
            <Icon icon="ep:plus" />
            <span>新增</span>
          </el-button>
        </template>
      </GridTable>
    </div>
  </Transition>
</template>
<style lang="scss" scoped>
.sticky-row-container {
  .contract-button {
    position: absolute;
    top: 13px;
    right: 16px;
    z-index: 1;
  }

  :deep(.vxe-tools--operate) {
    margin-right: 52px;
  }
}
</style>
