<script setup lang="ts">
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
      <audio :srcObject="store.local.videoStream" autoplay muted></audio>
    </div>
    <div ref="remoteAudios" class="remote-audios"></div>
    <div ref="videoMediaContainer" class="video-media-container">
      <div class="camera">
        <video :srcObject="store.local.videoStream" autoplay playsinline poster="./images/loader.gif"></video>
        <div class="volume-container">
          <div :class="`level${store.local.audioVolume}`" class="bar"></div>
        </div>
      </div>
    </div>
  </div>
</template>
