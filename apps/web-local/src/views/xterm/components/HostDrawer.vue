<script setup lang="ts">
import { IconPhDotDuotone } from '#/icons'

import HostDialog from './HostDialog.vue'

const emit = defineEmits(['select'])
const show = defineModel<boolean>()

const hostList: SSHConnectType[] = [
  {
    authType: 'password',
    username: 'root',
    hostname: '192.168.2.3',
    password: '1111',
    port: 22,
  },
  {
    authType: 'password',
    username: 'root',
    hostname: '47.109.53.182',
    password: 'QmR06qrd2S6q',
    port: 22,
  },
]

const showHostDialog = ref(false)
const handleClick = (host: SSHConnectType) => {
  emit('select', host)
  show.value = false
}
</script>

<template>
  <ElDrawer v-model="show" size="400" title="主机列表">
    <HostDialog v-model="showHostDialog" />
    <div class="host-list">
      <template v-for="item in hostList" :key="item.hostname">
        <div class="item flex gap-4">
          <div class="flex-auto">
            <IconPhDotDuotone class="icon" />
            <span>{{ item.hostname }}</span>
          </div>
          <ElLink type="danger">删除</ElLink>
          <ElLink type="primary">编辑</ElLink>
          <ElLink type="success" @click="handleClick(item)">连接</ElLink>
        </div>
      </template>
    </div>
    <template #footer>
      <ElButton type="primary" @click="showHostDialog = true">添加主机</ElButton>
    </template>
  </ElDrawer>
</template>
<style lang="scss" scoped>
.host-list {
  padding: 16px 0;

  .item {
    padding: 10px;
    border-bottom: 1px solid var(--el-border-color);
    transition: all 0.5s;

    &:hover {
      background-color: var(--el-fill-color);

      .icon {
        color: var(--el-color-primary);
      }
    }
  }
}
</style>
