<script setup lang="ts">
import InfoBar from './components/InfoBar.vue'
import StatusBar from './components/StatusBar.vue'
import ToolBar from './components/ToolBar.vue'
import VolumeBar from './components/VolumeBar.vue'
import { client, store } from './libs'

import './style.scss'

onMounted(() => {
  client.init()
})
</script>
<template>
  <div class="meeting-layout">
    <div class="room-layout">
      <div class="pined-container"></div>
      <div class="peers-container">
        <div :role="store.local.name" class="peer">
          <audio :srcObject="store.localStream.audio" autoplay muted></audio>
          <video
            :class="{ mirror: store.local.useMirror }"
            :srcObject="store.localStream.video"
            autoplay
            class="video"
            playsinline
            poster="./images/loader.gif"></video>
          <ToolBar />
          <StatusBar :peer="store.local" />
          <VolumeBar :volume="store.local.audioVolume" />
          <InfoBar :peer="store.local" />
        </div>
        <template v-for="(peer, peerId) in store.remoted" :key="peerId">
          <div :peerId="peerId" :role="peer.name" class="peer">
            <audio :srcObject="peer.audio" autoplay muted></audio>
            <video :srcObject="peer.video" autoplay class="video" playsinline poster="./images/loader.gif"></video>
            <StatusBar :peer="peer" />
            <InfoBar :peer="peer" />
          </div>
        </template>
      </div>
    </div>
  </div>
</template>
