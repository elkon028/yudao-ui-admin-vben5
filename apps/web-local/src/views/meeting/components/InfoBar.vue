<script setup lang="ts">
import { store } from '../libs'

defineOptions({
  name: 'SfuInfoBar',
})

const props = defineProps({
  data: {
    type: Object,
    default: () => ({}),
  },
})
</script>
<template>
  <div class="infobar-container">
    <span v-if="!props.data.id">⭐️ {{ store.local.peerName }}</span>
    <span v-else>{{ props.data.peerName }}</span>
  </div>
</template>
<style lang="scss" scoped>
.infobar-container {
  position: absolute;
  right: 0;
  bottom: 0;
  z-index: 1;
  display: flex;
  align-items: center;
  width: auto;
  height: 25px;
  padding: 10px;
  margin: 10px;
  font-size: 10px;
  color: #fff;
  background: var(--sfu-body-bg);
  border-radius: 5px;
}
</style>
