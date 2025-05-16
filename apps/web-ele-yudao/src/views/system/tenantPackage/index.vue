<script lang="ts" setup>
import { useVbenModal } from '@vben/common-ui'

import { TenantPackageApi } from '#/api'
import { DICT_TYPE, getIntDictOptions } from '#/utils'

import TenantPackageForm from './TenantPackageForm.vue'

const message = useMessage()

const formSchema = [
  {
    label: '套餐名',
    component: 'Input',
    fieldName: 'name',
    componentProps: {
      placeholder: '模糊查询套餐名',
    },
  },
  {
    label: '租户状态',
    component: 'Select',
    fieldName: 'status',
    componentProps: {
      options: getIntDictOptions(DICT_TYPE.COMMON_STATUS),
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
  { title: '套餐编号', field: 'id', align: 'center' },
  { title: '套餐名', field: 'name' },
  { title: '状态', field: 'status', align: 'center', slots: { default: 'status' } },
  { title: '备注', field: 'remark' },
  { title: '创建时间', field: 'createTime', formatter: 'formatDateTime' },
  {
    title: '操作',
    field: 'action',
    fixed: 'right',
    align: 'center',
    slots: { default: 'action' },
  },
]

const [GridTable, GridApi] = useGridTable({
  title: '套餐列表',
  formConfig: { schema: formSchema },
  gridConfig: { columns },
  fetchDataApi: TenantPackageApi.getTenantPackagePage,
})

const [FormModal, ModalApi] = useVbenModal({
  connectedComponent: TenantPackageForm,
})

const handleCommand = async (command: string, row?: Recordable) => {
  if (command === 'create') {
    ModalApi.setData({}).open()
  } else if (command === 'update') {
    ModalApi.setData(row).open()
  } else if (command === 'delete') {
    try {
      await message.delConfirm()
      await TenantPackageApi.deleteTenantPackage(row!.id)
      GridApi.grid.remove(row)
      message.success('删除成功')
    } catch {}
  }
}
</script>
<template>
  <PageLayout>
    <FormModal @submit="GridApi.query()" />
    <GridTable>
      <template #toolbar-tools>
        <el-button type="primary" v-access:code="['system:tenant-package:create']" @click="handleCommand('create')">
          <Icon icon="ep:plus" />
          <span>新增套餐</span>
        </el-button>
      </template>
      <template #status="{ row }">
        <DictTag :type="DICT_TYPE.COMMON_STATUS" :value="row.status" />
      </template>
      <template #action="{ row }">
        <el-button
          link
          type="primary"
          v-access:code="['system:tenant-package:update']"
          @click="handleCommand('update', row)">
          <Icon icon="ep:edit" />
          <span>修改</span>
        </el-button>
        <el-button
          link
          type="danger"
          v-access:code="['system:tenant-package:delete']"
          @click="handleCommand('delete', row)">
          <Icon icon="ep:delete" />
          <span>删除</span>
        </el-button>
      </template>
    </GridTable>
  </PageLayout>
</template>
