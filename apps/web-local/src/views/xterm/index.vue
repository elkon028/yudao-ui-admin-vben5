<script lang="ts" setup>
import { IconCarbonNewTab } from '#/icons'

import HostDrawer from './components/HostDrawer.vue'
import SSHClient from './SSHClient.vue'

const showHostDrawer = ref(false)
const currentHost = ref('192.168.2.3')
const hosts = reactive<SSHConnectType[]>([])
const handleConnect = (host: SSHConnectType) => {
  if (host.hostname) {
    currentHost.value = host.hostname
    if (!hosts.some((item) => item.hostname === host.hostname)) {
      hosts.push(host)
    }
  }
}
const handleEdit = (name: number | string | undefined, action: string) => {
  if (action === 'remove') {
    const index = hosts.findIndex((item) => item.hostname === name)
    hosts.splice(index, 1)
    if (index > 0) {
      currentHost.value = hosts[index - 1]!.hostname!
    }
  } else if (action === 'add') {
    showHostDrawer.value = true
  }
}
</script>
<template>
  <Page grow>
    <HostDrawer v-model="showHostDrawer" @select="handleConnect" />
    <ElTabs v-model="currentHost" class="h-full" editable type="border-card" @edit="handleEdit">
      <template #add-icon>
        <IconCarbonNewTab width="20" />
      </template>
      <template v-for="host in hosts" :key="host.hostname">
        <ElTabPane :label="host.hostname" :name="host.hostname">
          <SSHClient :key="host.hostname" :host="host" />
        </ElTabPane>
      </template>
    </ElTabs>
  </Page>
</template>
