<script setup lang="ts">
import StatusBar from './components/StatusBar.vue'
import ToolBar from './components/ToolBar.vue'
import VolumeBar from './components/VolumeBar.vue'
import { client, store } from './libs'

import './style.scss'

const videoMediaContainer = ref(null)
const localAudio = ref(null)
const remoteAudios = ref(null)

const useClinet = () => {
  watch([localAudio], async () => {
    if (localAudio.value) {
      client.init()
    }
  })
}
useClinet()
</script>
<template>
  <div class="meeting-layout">
    <div ref="localAudio" class="local-audio">
      <audio :srcObject="store.localStream.audio" autoplay muted></audio>
    </div>
    <div ref="remoteAudios" class="remote-audios"></div>
    <div ref="videoMediaContainer" class="video-media-container">
      <div class="camera">
        <video
          :class="{ mirror: store.local.useMirror }"
          :srcObject="store.localStream.video"
          autoplay
          class="video"
          playsinline
          poster="./images/loader.gif"></video>
        <ToolBar />
        <StatusBar />
        <VolumeBar :volume="store.local.audioVolume" />
      </div>
      <template v-for="(stream, consumerId) in store.remoteVideo" :key="consumerId">
        <div v-if="stream" class="camera">
          <video :srcObject="stream" autoplay class="video" playsinline poster="./images/loader.gif"></video>
        </div>
      </template>
    </div>
  </div>
</template>
