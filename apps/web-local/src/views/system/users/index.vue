<script setup lang="ts">
import { deptApi, roleApi, userApi } from '#/api'
import { IconEmail, IconPhone } from '#/icons'
import { arrayToTree } from '#/utils'

import UserPopup from './components/UserPopup.vue'

function useFetchData() {
  const loading = ref(false)
  const deptList = ref<KeyValue[]>([])
  const deptTree = ref<KeyValue[]>([])
  const roleList = ref<KeyValue[]>([])
  const dataset = ref<KeyValue[]>([])
  const param = reactive<KeyValue>({ status: -1 })
  const pager = ref<KeyValue>({ total: 0 })

  const fetchExtra = async () => {
    const result = await deptApi.list()
    roleList.value = await roleApi.list()
    deptList.value = result
    deptTree.value = arrayToTree(result)
  }

  const fetchData = async (page: null | number = null) => {
    loading.value = true
    param.page = page || 1
    const result = await userApi.list({ ...param, status: param.status === -1 ? undefined : param.status })
    dataset.value = result.items
    pager.value = result.meta
    loading.value = false
  }

  return { dataset, fetchData, fetchExtra, deptList, deptTree, roleList, loading, param, pager }
}

const { dataset, fetchData, fetchExtra, deptList, deptTree, roleList, loading, param, pager } = useFetchData()
const showDialog = ref(false)
const rows = ref()

provide('deptList', deptList)
provide('roleList', roleList)

function onShowDialog(row: KeyValue) {
  rows.value = row
  showDialog.value = true
}

onMounted(() => {
  fetchExtra()
  fetchData()
})

async function onUpdate(user: KeyValue) {
  if (user) {
    const index = dataset.value.findIndex((item: KeyValue) => item.id === user.id)
    if (index === -1) {
      dataset.value.unshift(user)
    } else {
      dataset.value.splice(index, 1, user)
    }
  }
}

async function onRemove(row: KeyValue) {
  try {
    await ElMessageBox.confirm(`你确定要删除用户[${row.username}]吗?`, 'Warning', {
      type: 'warning',
    })
    row.loading = true
    await userApi.delete(row.id)
    const index = dataset.value.findIndex((item: KeyValue) => item.id === row.id)
    dataset.value.splice(index, 1)
    ElMessage.success('操作成功')
  } catch {
    //
  } finally {
    row.loading = false
  }
}

const selected = ref<number[]>([])
async function onSelection(rows: KeyValue[]) {
  selected.value = rows.map((item) => item.id)
}
async function onCommand(command: string) {
  try {
    switch (command) {
      case 'delete': {
        await ElMessageBox.confirm(`你确定要删除所选用户吗?`, 'Warning', {
          type: 'warning',
        })
        loading.value = true
        await userApi.delete(selected.value)
        await fetchData()

        break
      }
      case 'kick': {
        loading.value = true
        await userApi.kick(selected.value)

        break
      }
      case 'status-false': {
        loading.value = true
        await userApi.setAttrs({ pk: selected.value, status: false })
        await fetchData(param.page)
        break
      }
      case 'status-true': {
        loading.value = true
        await userApi.setAttrs({ pk: selected.value, status: true })
        await fetchData(param.page)
        break
      }
      // No default
    }
    ElMessage.success('操作成功')
  } catch {
    //
  } finally {
    loading.value = false
  }
}
async function onAttrs(row: KeyValue) {
  try {
    row.loading = true
    await userApi.setAttrs({ pk: row.id, status: row.status, is_staff: row.is_staff, is_multipoint: row.is_multipoint })
    ElMessage.success('操作成功')
  } catch {
    //
  } finally {
    row.loading = false
  }
}
</script>
<template>
  <Page grow>
    <UserPopup v-model="showDialog" :rows="rows" @submit="onUpdate" />
    <template #search>
      <SearchLayout :cols="3">
        <SearchItem label="所属部门">
          <el-tree-select
            v-model="param.depts"
            :data="deptTree"
            :max-collapse-tags="2"
            :props="{ label: 'name' }"
            clearable
            collapse-tags
            collapse-tags-tooltip
            filterable
            multiple
            node-key="id"
            show-checkbox
            value-key="id" />
        </SearchItem>
        <SearchItem label="角色">
          <el-select v-model="param.roles" :max-collapse-tags="2" clearable collapse-tags multiple>
            <template v-for="role in roleList" :key="role.id">
              <el-option :label="role.name" :value="role.id" />
            </template>
          </el-select>
        </SearchItem>
        <SearchItem label="关键字">
          <el-input v-model="param.keyword" clearable placeholder="搜索用户、昵称、手机、邮箱" />
        </SearchItem>
        <SearchItem label="注册时间">
          <el-date-picker
            v-model="param.created_at"
            class="flex-1"
            end-placeholder="结束时间"
            format="YYYY-MM-DD"
            start-placeholder="开始时间"
            type="daterange"
            value-format="YYYY-MM-DD" />
        </SearchItem>
        <SearchItem label="登录时间">
          <el-date-picker
            v-model="param.login_time"
            class="flex-1"
            end-placeholder="结束时间"
            format="YYYY-MM-DD"
            start-placeholder="开始时间"
            type="daterange"
            value-format="YYYY-MM-DD" />
        </SearchItem>
        <SearchItem :gap="3" :span="3">
          <el-radio-group v-model="param.status" @change="fetchData()">
            <el-radio-button :value="-1">不限</el-radio-button>
            <el-radio-button :value="true">启用</el-radio-button>
            <el-radio-button :value="false">禁用</el-radio-button>
          </el-radio-group>
          <el-checkbox v-model="param.is_super" label="超级管理员" />
          <el-checkbox v-model="param.is_staff" label="后台登录" />
          <el-checkbox v-model="param.is_multipoint" label="多点登录" />
        </SearchItem>
        <template #extra>
          <el-button type="primary" @click="fetchData()">搜索</el-button>
          <el-button type="primary" @click="onShowDialog({})"> 创建用户 </el-button>
        </template>
      </SearchLayout>
    </template>
    <el-table :data="dataset" height="100%" v-loading="loading" @selection-change="onSelection">
      <el-table-column :selectable="(row) => row.id !== 1" align="center" type="selection" width="55" />
      <el-table-column align="center" label="ID" prop="id" width="60" />
      <el-table-column align="center" label="头像" width="60">
        <template #default="{ row }">
          <Avatar :alt="row.username" :size="30" :src="row.avatar" />
        </template>
      </el-table-column>
      <el-table-column label="用户名/昵称">
        <template #default="{ row }">
          <div>{{ row.username }}</div>
          <div>{{ row.nickname }}</div>
        </template>
      </el-table-column>
      <el-table-column label="部门/角色">
        <template #default="{ row }">
          <div class="mb-2">{{ row.dept?.name }}</div>
          <el-space>
            <template v-for="role in row.roles" :key="role.id">
              <ElTag>{{ role.name }}</ElTag>
            </template>
          </el-space>
        </template>
      </el-table-column>
      <el-table-column label="邮箱/手机号" width="200">
        <template #default="{ row }">
          <div>
            <IconEmail />
            <span class="ml-1">{{ row.email }}</span>
          </div>
          <div>
            <IconPhone />
            <span class="ml-1">{{ row.mobile }}</span>
          </div>
        </template>
      </el-table-column>
      <el-table-column align="center" label="注册时间" prop="created_at" width="120" />
      <el-table-column label="登录信息" width="200">
        <template #default="{ row }">
          <table class="simple-table">
            <tbody>
              <tr>
                <th width="20">次数</th>
                <td>{{ row.login_count }}</td>
              </tr>
              <tr>
                <th>地址</th>
                <td>{{ row.login_ipaddr }}</td>
              </tr>
              <tr>
                <th>时间</th>
                <td>{{ row.login_time }}</td>
              </tr>
            </tbody>
          </table>
        </template>
      </el-table-column>
      <el-table-column align="center" label="启用状态" width="80">
        <template #default="{ row }">
          <ElSwitch
            v-model="row.status"
            :disabled="row.id === 1"
            active-text="是"
            inactive-text="否"
            inline-prompt
            @change="onAttrs(row)" />
        </template>
      </el-table-column>
      <el-table-column align="center" label="后台登录" width="80">
        <template #default="{ row }">
          <ElSwitch
            v-model="row.is_staff"
            :disabled="row.id === 1"
            active-text="是"
            inactive-text="否"
            inline-prompt
            @change="onAttrs(row)" />
        </template>
      </el-table-column>
      <el-table-column align="center" label="多点登录" width="80">
        <template #default="{ row }">
          <ElSwitch
            v-model="row.is_multipoint"
            :disabled="row.id === 1"
            active-text="是"
            inactive-text="否"
            inline-prompt
            @change="onAttrs(row)" />
        </template>
      </el-table-column>
      <el-table-column align="center" label="操作" width="80">
        <template #default="{ row }">
          <el-space direction="vertical">
            <ElLink type="primary" @click="onShowDialog(row)">编辑</ElLink>
            <ElLink :disabled="row.id === 1" type="danger" @click="onRemove(row)">删除</ElLink>
          </el-space>
        </template>
      </el-table-column>
    </el-table>
    <template #footer>
      <div class="flex w-full items-center">
        <div class="flex-1">
          <el-dropdown
            :disabled="selected.length === 0"
            split-button
            trigger="click"
            type="primary"
            @command="onCommand">
            ({{ selected.length }})批量操作
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="status-true">启用所选</el-dropdown-item>
                <el-dropdown-item command="status-false">禁用所选</el-dropdown-item>
                <el-dropdown-item command="kick">强制下线</el-dropdown-item>
                <el-dropdown-item command="delete">删除所选</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
        <Pager :pager="pager" @change="fetchData" />
      </div>
    </template>
  </Page>
</template>
