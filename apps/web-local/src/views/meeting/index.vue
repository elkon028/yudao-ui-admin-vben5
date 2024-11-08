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

onMounted(async () => {
  await deviceManager.init()
  await presetManager.init()
})
</script>
<template>
  <div class="meeting-layout">
    <SwalDialog v-model="showSwal" :show-close="false" title="WebRTC SFU" width="1024">
      <div class="room-presets mb-4">
        <div class="video-container">
          <video
            :class="{ mirror: store.local.useMirror }"
            :srcObject="store.localStream.video"
            autoplay
            class="video"
            playsinline
            poster="./images/loader.gif"></video>
          <audio autoplay></audio>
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
              <IconFa6SolidMicrophone v-if="store.local.isAudioAllowed" />
              <IconFa6SolidMicrophoneSlash v-else color="red" />
            </button>
            <button :disabled="store.local.useScreen" @click="presetManager.toggleVideo()">
              <IconFa6SolidVideo v-if="store.local.isVideoAllowed" />
              <IconFa6SolidVideoSlash v-else color="red" />
            </button>
            <button @click="presetManager.toggleCameraMirror()">
              <IconFa6SolidArrowRightArrowLeft />
            </button>
          </div>
          <DeviceSelect
            v-model="store.local.videoDeviceId"
            :devices="store.mediaDevice.video"
            :disabled="store.local.useScreen" />
          <DeviceSelect
            v-model="store.local.audioDeviceId"
            :devices="store.mediaDevice.audio"
            :disabled="store.local.useScreen" />
          <DeviceSelect
            v-model="store.local.speakerDeviceId"
            :devices="store.mediaDevice.speaker"
            :disabled="store.local.useScreen" />
          <ElSelect v-model="store.local.videoFps" :disabled="store.local.useScreen" size="large">
            <ElOption :value="60" label="每秒 60 帧" />
            <ElOption :value="30" label="每秒 30 帧" />
            <ElOption :value="15" label="每秒 15 帧" />
            <ElOption :value="5" label="每秒 5 帧" />
          </ElSelect>
        </div>
      </div>
      <div class="px-4">
        <ElInput
          v-model="store.local.peerName"
          :input-style="{ 'text-align': 'center', '--el-input-inner-height': '46px' }"
          placeholder="请输入昵称"
          size="large"
          @keyup.enter="router.push('/meeting/room')" />
      </div>
      <template #footer>
        <ElButton :disabled="!store.local.peerName" size="large" type="primary" @click="router.push('/meeting/room')">
          进 入 会 议
        </ElButton>
      </template>
    </SwalDialog>
  </div>
</template>
