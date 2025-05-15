<script lang="ts" setup>
import { PostApi } from '#/api'
import { DICT_TYPE, getIntDictOptions } from '#/utils'

const formSchema = [
  {
    label: '岗位名称',
    component: 'Input',
    fieldName: 'name',
    componentProps: {
      placeholder: '模糊查询岗位名称',
    },
  },
  {
    label: '岗位编码',
    component: 'Input',
    fieldName: 'code',
    componentProps: {
      placeholder: '模糊查询岗位编码',
    },
  },
  {
    label: '岗位状态',
    component: 'Select',
    fieldName: 'status',
    componentProps: {
      options: getIntDictOptions(DICT_TYPE.COMMON_STATUS),
    },
  },
]

const columns = [
  { title: '岗位编号', field: 'id', align: 'center' },
  { title: '岗位名称', field: 'name' },
  { title: '岗位编码', field: 'code', align: 'center' },
  { title: '岗位顺序', field: 'sort', align: 'center' },
  { title: '状态', field: 'status', align: 'center', slots: { default: 'status' } },
  { title: '岗位备注', field: 'remark' },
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
  fetchDataApi: PostApi.getPostPage,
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
      <template #status="{ row }">
        <DictTag :type="DICT_TYPE.COMMON_STATUS" :value="row.status" />
      </template>
      <template #action="{ row }">
        <el-button type="primary" link v-access:code="['system:post:update']" @click="handleCommand('update', row)">
          <Icon icon="ep:edit" />修改
        </el-button>
        <el-button type="danger" link v-access:code="['system:post:delete']" @click="handleCommand('delete', row)">
          <Icon icon="ep:delete" />删除
        </el-button>
      </template>
    </GridTable>
  </PageLayout>
</template>
