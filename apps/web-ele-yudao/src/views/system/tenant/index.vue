<script lang="ts" setup>
import { TenantApi, TenantPackageApi } from '#/api'
import { DICT_TYPE, getIntDictOptions } from '#/utils'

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
  {
    title: '操作',
    field: 'action',
    fixed: 'right',
    align: 'center',
    slots: { default: 'action' },
  },
]

const [GridTable, GridApi] = useGridTable({
  title: '租户列表',
  formConfig: { schema: formSchema },
  gridConfig: { columns },
  fetchDataApi: TenantApi.getTenantPage,
})

const packageList = ref<TenantPackageApi.TenantPackageVO[]>([])
onMounted(async () => {
  packageList.value = await TenantPackageApi.getTenantPackageList()
})

const handleCommand = async (command: string, row: Recordable) => {
  if (command === 'deptSelect') {
    await GridApi.formApi.resetForm()
    await GridApi.formApi.setFieldValue('deptId', row.id, false)
    await GridApi.formApi.submitForm()
  }
}
</script>
<template>
  <PageLayout>
    <GridTable>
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
        <el-button type="primary" link v-access:code="['system:tenant:update']" @click="handleCommand('update', row)">
          <Icon icon="ep:edit" />修改
        </el-button>
        <el-button type="danger" link v-access:code="['system:tenant:delete']" @click="handleCommand('delete', row)">
          <Icon icon="ep:delete" />删除
        </el-button>
      </template>
    </GridTable>
  </PageLayout>
</template>
