<script lang="ts" setup>
import { useVbenModal } from '@vben/common-ui'

import { useClipboard } from '@vueuse/core'

import { InfraFileApi } from '#/api'
import { $t } from '#/locales'
import { openWindow } from '#/utils'

import { useMainGridColumns, useMainSearchSchema } from './data'
import Form from './modules/form.vue'

const message = useMessage()

const { copy } = useClipboard({ legacy: true })

const [FormModal, FormModalApi] = useVbenModal({
  connectedComponent: Form,
  destroyOnClose: true,
})

/** 打开 URL */
function openUrl(url?: string) {
  if (url) {
    openWindow(url)
  }
}

/** 表格操作按钮的回调函数 */
const onActionClick = async (command: string, row?: Recordable) => {
  try {
    if (command === 'upload') {
      FormModalApi.setData({}).open()
    } else if (command === 'edit') {
      FormModalApi.setData(row!).open()
    } else if (command === 'delete') {
      await message.delConfirm(`您确定要删除文件 ${row!.name} 吗？`)
      GridApi.setLoading(true, $t('ui.actionMessage.deleting', [row!.name]))
      await InfraFileApi.deleteFile(row!.id)
      message.success($t('ui.actionMessage.deleteSuccess', [row!.name]))
      GridApi.query()
    } else if (command === 'copyUrl') {
      if (!row?.url) {
        return message.error('文件 URL 为空')
      }
      try {
        await copy(row.url)
        message.success('复制成功')
      } catch {
        message.error('复制失败')
      }
    }
  } catch {
    //
  } finally {
    GridApi.setLoading(false, null)
  }
}

const [GridTable, GridApi, SearchForm, formValues] = useGridTable({
  formConfig: {
    schemas: useMainSearchSchema(),
    onSubmit: () => {
      GridApi.reload(formValues.value)
    },
  },
  gridConfig: {
    columns: useMainGridColumns(onActionClick),
  },
  fetchDataApi: InfraFileApi.getFilePage,
})
</script>

<template>
  <PageLayout>
    <template #header>
      <SearchForm compact />
    </template>
    <FormModal @success="GridApi.query()" />
    <GridTable table-title="文件列表">
      <template #toolbar-tools>
        <ElButton round type="primary" @click="onActionClick('upload')">
          <Icon icon="el:upload" />
          <span>上传图片</span>
        </ElButton>
      </template>
      <template #file-content="{ row }">
        <ElImage
          v-if="row.type && row.type.includes('image')"
          :src="row.url"
          @error="() => void 0"
          class="size-[32px]"
          preview-teleported
          :preview-src-list="[row.url]">
          <template #error>
            <Icon icon="el:picture" class="size-[80%]" />
          </template>
        </ElImage>
        <ElButton v-else-if="row.type && row.type.includes('pdf')" type="primary" link @click="() => openUrl(row.url)">
          预览
        </ElButton>
        <ElButton v-else type="primary" link @click="() => openUrl(row.url)"> 下载 </ElButton>
      </template>
    </GridTable>
  </PageLayout>
</template>
