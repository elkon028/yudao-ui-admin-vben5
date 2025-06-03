<script lang="ts" setup>
import type { UploadRawFile } from 'element-plus'

import { useVbenModal } from '@vben/common-ui'

import { ElButton, ElMessage, ElUpload } from 'element-plus'

import { useVbenForm } from '#/adapter/form'
import { SystemUserApi } from '#/api'
import { $t } from '#/locales'
import { downloadFileFromBlobPart } from '#/utils'

import { useImportFormSchema } from '../data'

const emit = defineEmits(['success'])

const [Form, FormApi] = useVbenForm({
  commonConfig: {
    componentProps: {
      clearable: true,
    },
    formItemClass: 'col-span-2',
    labelWidth: 100,
  },
  layout: 'horizontal',
  schema: useImportFormSchema(),
  showDefaultActions: false,
})

const [Modal, ModalApi] = useVbenModal({
  async onConfirm() {
    const { valid } = await FormApi.validate()
    if (!valid) {
      return
    }
    ModalApi.lock()
    // 提交表单
    const data = await FormApi.getValues()
    try {
      await SystemUserApi.importUser(data.file, data.updateSupport)
      // 关闭并提示
      await ModalApi.close()
      emit('success')
      ElMessage.success($t('ui.actionMessage.operationSuccess'))
    } finally {
      ModalApi.unlock()
    }
  },
})

/** 上传前 */
function beforeUpload(file: UploadRawFile) {
  FormApi.setFieldValue('file', file)
  return false
}

/** 下载模版 */
async function onDownload() {
  const data = await SystemUserApi.importUserTemplate()
  downloadFileFromBlobPart({ fileName: '用户导入模板.xls', source: data })
}
</script>

<template>
  <Modal title="导入用户">
    <Form class="mx-4">
      <template #file>
        <div class="w-full">
          <ElUpload :max-count="1" accept=".xls,.xlsx" :auto-upload="false" :before-upload="beforeUpload">
            <ElButton type="primary"> 选择 Excel 文件 </ElButton>
          </ElUpload>
        </div>
      </template>
    </Form>
    <template #prepend-footer>
      <div class="flex flex-auto items-center">
        <ElButton @click="onDownload"> 下载导入模板 </ElButton>
      </div>
    </template>
  </Modal>
</template>
