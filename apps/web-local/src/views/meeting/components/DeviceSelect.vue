<script setup lang="ts">
import DeviceOption from './DeviceOption.vue'

defineOptions({
  name: 'DeviceSelect',
})

const props = defineProps(['devices', 'disabled'])
const model = defineModel()

const { devices, disabled } = toRefs(props)
</script>

<template>
  <ElSelect v-model="model" :disabled="disabled" size="large">
    <ElOption v-for="device in devices" :key="device.deviceId" :label="device.label" :value="device.deviceId">
      <DeviceOption :device="device" />
    </ElOption>
  </ElSelect>
</template>
