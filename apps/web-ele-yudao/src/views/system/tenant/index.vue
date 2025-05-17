<script lang="ts" setup>
import { useVbenModal } from '@vben/common-ui'

import { TenantApi, TenantPackageApi } from '#/api'
import { DICT_TYPE, downloadFileFromBlob, getIntDictOptions } from '#/utils'

import TenantForm from './TenantForm.vue'

const message = useMessage()

const formSchema = [
  {
    label: '租户名称',
    component: 'Input',
    fieldName: 'name',
    componentProps: {
      placeholder: '模糊查询租户名称',
    },
  },
  {
    label: '联系人',
    component: 'Input',
    fieldName: 'contactName',
    componentProps: {
      placeholder: '模糊查询联系人',
    },
  },
  {
    label: '联系手机',
    component: 'Input',
    fieldName: 'contactMobile',
    componentProps: {
      placeholder: '模糊查询联系手机',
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
  { title: '租户编号', field: 'id', align: 'center' },
  { title: '租户名称', field: 'name' },
  { title: '租户套餐', field: 'packageId', align: 'center', slots: { default: 'package' } },
  { title: '联系人', field: 'contactName', align: 'center' },
  { title: '联系手机', field: 'contactMobile', align: 'center' },
  {
    title: '账号额度',
    field: 'accountCount',
    align: 'center',
    className: 'text-red-500',
    formatter: ({ cellValue }: { cellValue: number }) => {
      return `¥${cellValue}`
    },
  },
  { title: '绑定域名', field: 'website' },
  { title: '租户状态', field: 'status', align: 'center', slots: { default: 'status' } },
  { title: '过期时间', field: 'expireTime', formatter: 'formatDateTime' },
  { title: '创建时间', field: 'createTime', formatter: 'formatDateTime' },
  { title: '操作', slots: { default: 'action' } },
]

const [GridTable, GridApi] = useGridTable({
  title: '租户列表',
  formConfig: { schema: formSchema },
  gridConfig: {
    columns,
    exportConfig: {
      remote: false,
      filename: '租户列表',
      types: ['xlsx'],
      async exportMethod() {
        const data = await TenantApi.exportTenant(GridApi.formApi.getValues() as any)
        downloadFileFromBlob({ source: data, fileName: '租户列表.xlsx' })
      },
    },
  },
  fetchDataApi: TenantApi.getTenantPage,
})

const packageList = ref<TenantPackageApi.TenantPackageVO[]>([])
onMounted(async () => {
  packageList.value = await TenantPackageApi.getTenantPackageList()
})

const [FormModal, ModalApi] = useVbenModal({
  connectedComponent: TenantForm,
})

const handleCommand = async (command: string, row?: Recordable) => {
  if (command === 'create') {
    ModalApi.setData({}).open()
  } else if (command === 'update') {
    ModalApi.setData(row).open()
  } else if (command === 'delete') {
    try {
      await message.delConfirm()
      await TenantApi.deleteTenant(row!.id)
      GridApi.grid.remove(row)
      message.success('删除成功')
    } catch {}
  }
}

const [SearchForm, formValues] = useSearchForm({
  cols: 3,
  columns: [
    { label: '租户名称0', field: 'name1', type: 'Input' },
    { label: '租户名称1', field: 'name2', type: 'Input' },
    { label: '租户名称2', field: 'name3', type: 'Input' },
    { label: '租户名称3', field: 'name4', type: 'Input' },
    { label: '租户名称4', field: 'name5', type: 'Select', options: getIntDictOptions(DICT_TYPE.COMMON_STATUS) },
  ],
  onSubmit: () => {
    console.log(formValues)
  },
})
</script>
<template>
  <PageLayout>
    <SearchForm />
    {{ formValues }}
    <FormModal @submit="GridApi.query()" />
    <GridTable>
      <template #toolbar-tools>
        <el-button type="primary" v-access:code="['system:tenant:create']" @click="handleCommand('create')">
          <Icon icon="ep:plus" />
          <span>新增租户</span>
        </el-button>
      </template>
      <template #package="{ row }">
        <el-tag v-if="row.packageId === 0" type="danger">系统租户</el-tag>
        <template v-else v-for="item in packageList">
          <el-tag type="success" :key="item.id" v-if="item.id === row.packageId">
            {{ item.name }}
          </el-tag>
        </template>
      </template>
      <template #status="{ row }">
        <DictTag :type="DICT_TYPE.COMMON_STATUS" :value="row.status" />
      </template>
      <template #action="{ row }">
        <el-button link type="primary" v-access:code="['system:tenant:update']" @click="handleCommand('update', row)">
          <Icon icon="ep:edit" />
          <span>修改</span>
        </el-button>
        <el-button
          link
          type="danger"
          :disabled="row.packageId === 0"
          v-access:code="['system:tenant:delete']"
          @click="handleCommand('delete', row)">
          <Icon icon="ep:delete" />
          <span>删除</span>
        </el-button>
      </template>
    </GridTable>
  </PageLayout>
</template>
