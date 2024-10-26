<script setup lang="ts">
import DeviceSelect from './components/DeviceSelect.vue'
import SwalDialog from './components/SwalDialog/index.vue'
import {
  IconFa6SolidArrowRightArrowLeft,
  IconFa6SolidArrowsRotate,
  IconFa6SolidCircleStop,
  IconFa6SolidDesktop,
  IconFa6SolidMicrophone,
  IconFa6SolidMicrophoneSlash,
  IconFa6SolidVideo,
  IconFa6SolidVideoSlash,
} from './libs/icons'
import { Room, store } from './libs/Room'

import './style.scss'

const room = new Room()
const preset = room.createPreset()
const showSwal = ref(true)
const videoRef = ref(null)
const audioRef = ref(null)

const useRoom = () => {
  watch([videoRef, audioRef], async () => {
    if (videoRef.value && audioRef.value) {
      await room.initEnumerateDevices()
      await preset.init(videoRef.value, audioRef.value)
    }
  })
}
useRoom()
</script>
<template>
  <div class="meeting-layout">
    <SwalDialog v-model="showSwal" :show-close="false" title="MiroTalk SFU" width="1024">
      <div class="room-presets">
        <div class="video-container">
          <video
            ref="videoRef"
            :class="{ mirror: store.config.useMirror }"
            autoplay
            class="video"
            playsinline
            poster="./images/loader.gif"></video>
          <audio ref="audioRef" autoplay></audio>
        </div>
        <div class="controls">
          <div class="icons">
            <button @click="room.refreshAllDevices()">
              <IconFa6SolidArrowsRotate />
            </button>
            <button @click="preset.toggleScreenSharing()">
              <IconFa6SolidCircleStop v-if="store.local.useScreen" />
              <IconFa6SolidDesktop v-else />
            </button>
            <button @click="preset.toggleAudio()">
              <IconFa6SolidMicrophone v-if="store.config.useAudio" />
              <IconFa6SolidMicrophoneSlash v-else color="red" />
            </button>
            <button :disabled="store.local.useScreen" @click="preset.toggleVideo()">
              <IconFa6SolidVideo v-if="store.config.useVideo" />
              <IconFa6SolidVideoSlash v-else color="red" />
            </button>
            <button @click="preset.toggleCameraMirror()">
              <IconFa6SolidArrowRightArrowLeft />
            </button>
          </div>
          <DeviceSelect
            v-model="store.config.videoDeviceId"
            :devices="store.local.videoDevices"
            :disabled="store.local.useScreen" />
          <DeviceSelect
            v-model="store.config.audioDeviceId"
            :devices="store.local.audioDevices"
            :disabled="store.local.useScreen" />
          <DeviceSelect
            v-model="store.config.speakerDeviceId"
            :devices="store.local.speakerDevices"
            :disabled="store.local.useScreen" />
          <ElSelect v-model="store.config.videoFps" :disabled="store.local.useScreen" size="large">
            <ElOption :value="60" label="每秒 60 帧" />
            <ElOption :value="30" label="每秒 30 帧" />
            <ElOption :value="15" label="每秒 15 帧" />
            <ElOption :value="5" label="每秒 5 帧" />
          </ElSelect>
        </div>
      </div>
      <template #footer>
        <ElButton size="large" type="primary" @click="room.createClient()"> 进 入 会 议 </ElButton>
      </template>
    </SwalDialog>
  </div>
</template>
