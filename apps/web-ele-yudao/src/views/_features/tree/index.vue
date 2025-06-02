<script setup lang="ts">
import type { SystemMenu } from '#/api'

import { SystemMenuApi } from '#/api'

const data = ref<SystemMenu.Menu[]>([])
const value = ref<number[]>([1139, 1138, 1224, 1])
onMounted(async () => {
  await nextTick()
  data.value = await SystemMenuApi.getMenuList()
})
</script>
<template>
  <PageLayout>
    <Tree v-model="value" :data="data" show-checkbox check-strictly />
  </PageLayout>
</template>
