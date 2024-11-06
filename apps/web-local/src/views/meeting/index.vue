<script setup lang="ts">
import DeviceSelect from './components/DeviceSelect.vue'
import SwalDialog from './components/SwalDialog/index.vue'
import { deviceManager, presetManager, store } from './libs'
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

import './style.scss'

const router = useRouter()

const showSwal = ref(true)
const videoRef = ref(null)
const audioRef = ref(null)

const useRoom = () => {
  watch([videoRef, audioRef], async () => {
    if (videoRef.value && audioRef.value) {
      await deviceManager.initEnumerateDevices()
      await presetManager.init(videoRef.value, audioRef.value)
    }
  })
}
useRoom()
</script>
<template>
  <div class="meeting-layout">
    <SwalDialog v-model="showSwal" :show-close="false" title="MiroTalk SFU" width="1024">
      <div class="room-presets mb-4">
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
            <button @click="deviceManager.refreshAllDevices()">
              <IconFa6SolidArrowsRotate />
            </button>
            <button @click="presetManager.toggleScreenSharing()">
              <IconFa6SolidCircleStop v-if="store.local.useScreen" />
              <IconFa6SolidDesktop v-else />
            </button>
            <button @click="presetManager.toggleAudio()">
              <IconFa6SolidMicrophone v-if="store.config.useAudio" />
              <IconFa6SolidMicrophoneSlash v-else color="red" />
            </button>
            <button :disabled="store.local.useScreen" @click="presetManager.toggleVideo()">
              <IconFa6SolidVideo v-if="store.config.useVideo" />
              <IconFa6SolidVideoSlash v-else color="red" />
            </button>
            <button @click="presetManager.toggleCameraMirror()">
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
      <ElInput v-model="store.local.peerName" placeholder="请输入昵称" size="large" />
      <template #footer>
        <ElButton :disabled="!store.local.peerName" size="large" type="primary" @click="router.push('/meeting/room')">
          进 入 会 议
        </ElButton>
      </template>
    </SwalDialog>
  </div>
</template>
